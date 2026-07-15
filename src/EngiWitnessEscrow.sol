// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EngiWitnessEscrow
/// @notice External-collateral bond/slash custody for engi/L1 witnesses
///         (ADR-2607994000: permissionless staking, EN itself is deliberately
///         NOT the bond asset since it nets to zero and has no external
///         price -- bonding it would give zero real economic disincentive).
///         Implements the SHAPE `engi.stake.cljc` (kotoba-lang/engi) already
///         designed and tested off-chain: bond records carry an amount AND
///         a role bitmask (:ordering / :recompute, ADR-2607995000 §5's
///         unified witness market), an unbonding delay prevents "misbehave
///         then immediately withdraw", and slashing splits a bond between a
///         burn-equivalent destination and a whistleblower reward.
///
/// @dev    Honest scope note (this contract is a LOCAL-TEST-ONLY design
///         exercise, per the owner's explicit instruction -- it is NOT
///         deployed to any real network with real funds as part of this
///         work; deploying a contract that custodies third-party money is a
///         separate, higher-stakes decision requiring its own explicit
///         review):
///
///         - Slashing is ARBITER-gated, not on-chain-signature-verified.
///           engi.stake.cljc already does real Ed25519 equivocation
///           detection/verification OFF-chain (detect-equivocation /
///           verify-equivocation-evidence) -- EVM's native `ecrecover` is
///           secp256k1-only, so re-verifying an Ed25519 (did:key) signature
///           on-chain would need an additional Ed25519 precompile/library
///           this contract deliberately does not take on for a v1 whose
///           bootstrap state is "single operator" anyway (ADR-2607994000's
///           own honest framing: Day 1 arbiter == the operator). `evidence`
///           is recorded as an opaque `bytes32` reference (e.g. a content
///           hash of the off-chain-verified equivocation evidence) for
///           audit, not re-checked here.
///         - "Burn" sends the slashed majority to a configured `treasury`
///           address, not to a true burn sink -- an ERC20 like USDC has no
///           native burn function this contract can call, so "removed from
///           circulation" is approximated as "moved to a designated,
///           separately-governed address", which is the honest limit of
///           what a generic ERC20 allows.
///         - `arbiter` starts as a single address (the operator, matching
///           "Day 1: n=1" in ADR-2607994000) and is updatable to a
///           multisig/governance contract later without redeploying this
///           contract -- a bond holder never needs to re-bond when the
///           arbiter changes.
/// @dev Minimal ERC20 interface -- self-contained, no external dependency
///      (OpenZeppelin etc.) for this design exercise.
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract EngiWitnessEscrow {
    uint8 public constant ROLE_ORDERING = 1;
    uint8 public constant ROLE_RECOMPUTE = 2;

    struct BondRecord {
        uint256 amount;
        uint8 roles;
    }

    IERC20 public immutable bondToken;
    address public treasury;
    address public arbiter;
    uint256 public minBond;
    uint256 public unbondDelaySeconds;

    mapping(address => BondRecord) public bonds;
    mapping(address => uint256) public unbondRequestedAt;

    event Bonded(address indexed witness, uint256 amount, uint8 roles, uint256 newTotal);
    event UnbondRequested(address indexed witness, uint256 requestedAt, uint256 availableAt);
    event UnbondCancelled(address indexed witness);
    event Withdrawn(address indexed witness, uint256 amount);
    event Slashed(
        address indexed witness,
        uint256 burned,
        address indexed rewardedTo,
        uint256 rewarded,
        bytes32 evidenceRef
    );
    event ArbiterUpdated(address indexed previousArbiter, address indexed newArbiter);
    event MinBondUpdated(uint256 previousMinBond, uint256 newMinBond);
    event UnbondDelayUpdated(uint256 previousDelay, uint256 newDelay);

    error NotArbiter();
    error ZeroAmount();
    error NoBond();
    error UnbondNotRequested();
    error UnbondStillDelayed(uint256 availableAt);
    error InvalidFractions();
    error TransferFailed();

    modifier onlyArbiter() {
        if (msg.sender != arbiter) revert NotArbiter();
        _;
    }

    constructor(
        address _bondToken,
        address _arbiter,
        address _treasury,
        uint256 _minBond,
        uint256 _unbondDelaySeconds
    ) {
        bondToken = IERC20(_bondToken);
        arbiter = _arbiter;
        treasury = _treasury;
        minBond = _minBond;
        unbondDelaySeconds = _unbondDelaySeconds;
    }

    /// @notice Bond `amount` of `bondToken`, adding `roles` (a bitmask of
    ///         ROLE_ORDERING / ROLE_RECOMPUTE) to the caller's existing
    ///         roles. Permissionless: no admission check beyond the ERC20
    ///         transfer succeeding -- eligibility (amount >= minBond) is an
    ///         OFF-CHAIN concern (engi.stake.cljc's eligible-witnesses reads
    ///         `bondOf` and `minBond` and decides witness-set membership per
    ///         epoch; this contract only custodies and never gates who may
    ///         deposit).
    function bond(uint256 amount, uint8 roles) external {
        if (amount == 0) revert ZeroAmount();
        BondRecord storage b = bonds[msg.sender];
        b.amount += amount;
        b.roles |= roles;
        // Cancel any pending unbond -- adding stake while "on the way out"
        // would otherwise let a withdrawal-in-progress silently include
        // funds bonded after the request, which is not what a caller
        // requesting unbond meant to withdraw.
        delete unbondRequestedAt[msg.sender];
        if (!bondToken.transferFrom(msg.sender, address(this), amount)) revert TransferFailed();
        emit Bonded(msg.sender, amount, roles, b.amount);
    }

    /// @notice Start the unbonding clock. Does not move funds -- see
    ///         `withdraw`. Equivocation evidence about the caller's most
    ///         recent active epoch can still be filed and slashed during
    ///         `unbondDelaySeconds` (ADR-2607994000 Decision #6 -- no
    ///         escaping with the stake right after misbehaving).
    function requestUnbond() external {
        if (bonds[msg.sender].amount == 0) revert NoBond();
        unbondRequestedAt[msg.sender] = block.timestamp;
        emit UnbondRequested(msg.sender, block.timestamp, block.timestamp + unbondDelaySeconds);
    }

    /// @notice Cancel a pending unbond request -- the witness keeps its
    ///         bond and stays eligible without needing to re-bond funds it
    ///         never actually withdrew.
    function cancelUnbond() external {
        if (unbondRequestedAt[msg.sender] == 0) revert UnbondNotRequested();
        delete unbondRequestedAt[msg.sender];
        emit UnbondCancelled(msg.sender);
    }

    /// @notice Withdraw the caller's ENTIRE bond once `unbondDelaySeconds`
    ///         has elapsed since `requestUnbond`. Removes the bond record
    ///         and role membership entirely (a partial-amount withdrawal
    ///         while remaining a witness is not supported in this design --
    ///         a witness that wants to reduce its bond unbonds fully then
    ///         re-bonds the smaller amount).
    function withdraw() external {
        uint256 requestedAt = unbondRequestedAt[msg.sender];
        if (requestedAt == 0) revert UnbondNotRequested();
        uint256 availableAt = requestedAt + unbondDelaySeconds;
        if (block.timestamp < availableAt) revert UnbondStillDelayed(availableAt);
        uint256 amount = bonds[msg.sender].amount;
        if (amount == 0) revert NoBond();
        delete bonds[msg.sender];
        delete unbondRequestedAt[msg.sender];
        if (!bondToken.transfer(msg.sender, amount)) revert TransferFailed();
        emit Withdrawn(msg.sender, amount);
    }

    /// @notice Remove `witness`'s ENTIRE bond, splitting it between
    ///         `treasury` (the burn-equivalent destination,
    ///         `burnFractionBps`/10000 of the bond) and `rewardTo` (the
    ///         whistleblower who submitted the evidence,
    ///         `whistleblowerFractionBps`/10000). `evidenceRef` is an
    ///         opaque pointer (e.g. a hash of the off-chain equivocation
    ///         evidence engi.stake.cljc's verify-equivocation-evidence
    ///         already checked) recorded for audit only -- see the contract
    ///         docstring for why re-verification is not done on-chain.
    ///         Fractions must sum to exactly 10000 (100.00%), matching
    ///         engi.stake.cljc's `slash` invariant.
    function slash(
        address witness,
        uint16 burnFractionBps,
        uint16 whistleblowerFractionBps,
        address rewardTo,
        bytes32 evidenceRef
    ) external onlyArbiter {
        if (uint256(burnFractionBps) + uint256(whistleblowerFractionBps) != 10000) revert InvalidFractions();
        uint256 amount = bonds[witness].amount;
        if (amount == 0) revert NoBond();
        uint256 reward = (amount * whistleblowerFractionBps) / 10000;
        uint256 burned = amount - reward;
        delete bonds[witness];
        delete unbondRequestedAt[witness];
        if (burned > 0) {
            if (!bondToken.transfer(treasury, burned)) revert TransferFailed();
        }
        if (reward > 0 && rewardTo != address(0)) {
            if (!bondToken.transfer(rewardTo, reward)) revert TransferFailed();
        }
        emit Slashed(witness, burned, rewardTo, reward, evidenceRef);
    }

    /// @notice Read a witness's current bond amount and role bitmask.
    function bondOf(address witness) external view returns (uint256 amount, uint8 roles) {
        BondRecord storage b = bonds[witness];
        return (b.amount, b.roles);
    }

    /// @notice Does `witness` hold `role` (ROLE_ORDERING/ROLE_RECOMPUTE)?
    function hasRole(address witness, uint8 role) external view returns (bool) {
        return (bonds[witness].roles & role) == role;
    }

    // ── arbiter-governed configuration ───────────────────────────────────
    // Same stake-weighted-quorum-vote governance ADR-2607994000 Decision #8
    // describes for min-bond/unbond-delay is expected to call these through
    // whatever `arbiter` currently is (a single operator address today, a
    // multisig/governance contract once real independent witnesses exist --
    // this contract does not need to change to support that transition).

    function updateArbiter(address newArbiter) external onlyArbiter {
        emit ArbiterUpdated(arbiter, newArbiter);
        arbiter = newArbiter;
    }

    function updateMinBond(uint256 newMinBond) external onlyArbiter {
        emit MinBondUpdated(minBond, newMinBond);
        minBond = newMinBond;
    }

    function updateUnbondDelay(uint256 newDelaySeconds) external onlyArbiter {
        emit UnbondDelayUpdated(unbondDelaySeconds, newDelaySeconds);
        unbondDelaySeconds = newDelaySeconds;
    }
}
