// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EngiWitnessEscrow
/// @notice External-collateral bond/slash custody for engi/L1 witnesses
///         (ADR-2607994000: permissionless staking, EN itself is deliberately
///         NOT the bond asset since it nets to zero and has no external
///         price -- bonding it would give zero real economic disincentive).
///         Implements the SHAPE `inga.stake` (kotoba-lang/inga, moved there
///         from engi) already designed and tested off-chain: bond records
///         carry an amount AND a role bitmask (:ordering / :recompute,
///         ADR-2607995000 §5's unified witness market), an unbonding delay
///         prevents "misbehave then immediately withdraw", and slashing
///         splits a bond between a burn-equivalent destination and a
///         whistleblower reward.
///
/// @dev    Honest scope note (this contract is a LOCAL-TEST-ONLY design
///         exercise, per the owner's explicit instruction -- it is NOT
///         deployed to any real network with real funds as part of this
///         work; deploying a contract that custodies third-party money is a
///         separate, higher-stakes decision requiring its own explicit
///         review).
///
/// @dev    ## What changed 2026-08-05 (superproject ADR-2608055000, G3/G4)
///
///         An audit of the slash design against its own stated goal -- that
///         an honest participant cannot lose property -- found this contract
///         failing two of the five invariants it is supposed to uphold:
///
///         **I4, no adjudicator exists.** `slash()` was `onlyArbiter`, took
///         an `evidenceRef` it never checked, and moved the entire bond in
///         one transaction. A single key could confiscate anyone's
///         collateral, with no proof, no delay, and no way to object. That is
///         not custody, it is discretion wearing custody's clothes.
///
///         **I5, the exit cannot be blocked.** `updateUnbondDelay()` had no
///         upper bound and applied retroactively, so the arbiter could set
///         the delay to a century and freeze every bond holder out of their
///         own funds, permanently, in one call.
///
///         ### What is fixed, and what honestly is not
///
///         EVM's native `ecrecover` is secp256k1-only, so re-verifying an
///         Ed25519 (`did:key`) equivocation proof on-chain needs a precompile
///         or library this v1 still does not take on. **So this contract
///         cannot decide truth, and does not pretend to.** What it can do is
///         remove the ability to act on a claim UNILATERALLY and INSTANTLY:
///
///         1. **Two-step, timelocked.** `proposeSlash` records a claim and
///            emits the evidence reference; only after `slashTimelockSeconds`
///            can `executeSlash` move funds. The accused learns of the
///            accusation, and can publish a rebuttal, BEFORE the money moves
///            rather than after.
///         2. **Separated keys.** A `guardian`, distinct from the `arbiter`,
///            can veto a pending slash but can never create one. Neither key
///            alone can confiscate. The guardian rotates ITSELF -- if the
///            arbiter could replace it, the separation would be decorative.
///         3. **Proposals expire.** An unexecuted proposal can be cleared by
///            anyone after `SLASH_EXECUTION_WINDOW`, because a pending slash
///            blocks withdrawal and an immortal pending slash would be the
///            freeze-out of I5 through a different door.
///         4. **Vetoed evidence is spent.** The same `evidenceRef` cannot be
///            re-proposed after a veto, so a veto is a decision rather than a
///            speed bump the arbiter walks around by resubmitting.
///
///         This is forced delay, forced publicity, and split authority. It is
///         NOT adjudication, and no deployment may describe it as such. The
///         real fix is verifying the proof itself on-chain -- either an
///         Ed25519 precompile over `inga.stake`'s equivocation evidence, or a
///         quorum certificate from `inga` -- at which point `arbiter` and
///         `guardian` should both disappear rather than be reduced in scope.
///
///         ### The freeze that is still open, stated rather than buried
///
///         A pending slash blocks `withdraw`, and `expireSlash` bounds any
///         SINGLE proposal. It does not bound a SEQUENCE of them: an arbiter
///         willing to keep proposing -- with a fresh `evidenceRef` each time,
///         which costs it nothing -- can keep a bonded witness from exiting
///         indefinitely, roughly `slashTimelockSeconds + SLASH_EXECUTION_WINDOW`
///         per cycle. The guardian can veto each one, but that requires a
///         guardian that is present and willing, every cycle.
///
///         This is not an oversight that a cleverer state machine closes. Any
///         bond that can be slashed can be frozen by an accusation; the only
///         thing that makes the accusation accountable is being able to CHECK
///         it, which is precisely what this contract cannot do. It is
///         therefore the same gap as I4 seen from the other side, it resolves
///         with the same fix (on-chain verification), and until then anyone
///         bonding here is trusting the arbiter not to do it -- which is a
///         thing to know BEFORE bonding, not after.
///
///         "Burn" still sends the slashed majority to a configured `treasury`
///         address, not a true burn sink -- a generic ERC20 (USDC) has no
///         burn function this contract can call.
/// @dev Minimal ERC20 interface -- self-contained, no external dependency
///      (OpenZeppelin etc.) for this design exercise.
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract EngiWitnessEscrow {
    uint8 public constant ROLE_ORDERING = 1;
    uint8 public constant ROLE_RECOMPUTE = 2;

    /// @notice Hard ceiling on the unbonding delay. Immutable and not
    ///         governable: a governable bound is not a bound. Without this a
    ///         single `updateUnbondDelay` call freezes every bond holder out
    ///         of their own collateral forever (ADR-2608055000 I5).
    uint256 public constant MAX_UNBOND_DELAY_SECONDS = 30 days;

    /// @notice Floor on the slash timelock. A timelock short enough that the
    ///         accused cannot notice and respond is the same unilateral
    ///         confiscation with extra steps.
    uint256 public constant MIN_SLASH_TIMELOCK_SECONDS = 1 days;

    /// @notice Ceiling on the slash timelock. Two reasons, and the second one
    ///         was found by `forge lint` rather than by reading:
    ///
    ///         1. A pending slash blocks `withdraw`, so an enormous timelock
    ///            is an enormous freeze -- I5 through the slashing door.
    ///         2. `executableAt` is stored as `uint64`. Without an upper
    ///            bound, a timelock near 2**256 would TRUNCATE in that cast
    ///            and land in the past, making every proposal instantly
    ///            executable -- the timelock defeating itself. Bounded here,
    ///            `block.timestamp + slashTimelockSeconds` cannot approach
    ///            2**64 and the cast is provably lossless.
    uint256 public constant MAX_SLASH_TIMELOCK_SECONDS = 30 days;

    /// @notice How long a matured proposal stays executable. After this
    ///         anyone may expire it, which is what stops a pending slash --
    ///         which blocks withdrawal -- from becoming a permanent freeze.
    uint256 public constant SLASH_EXECUTION_WINDOW = 7 days;

    struct BondRecord {
        uint256 amount;
        uint8 roles;
    }

    struct PendingSlash {
        uint16 burnFractionBps;
        uint16 whistleblowerFractionBps;
        address rewardTo;
        bytes32 evidenceRef;
        uint64 executableAt;
    }

    IERC20 public immutable bondToken;
    uint256 public immutable slashTimelockSeconds;
    address public treasury;
    address public arbiter;
    address public guardian;
    uint256 public minBond;
    uint256 public unbondDelaySeconds;

    mapping(address => BondRecord) public bonds;
    mapping(address => uint256) public unbondRequestedAt;
    /// @notice The deadline a pending unbond matures at, SNAPSHOT when the
    ///         request was made. `withdraw` reads this rather than recomputing
    ///         from the current `unbondDelaySeconds`, so raising the delay
    ///         cannot extend a withdrawal already in flight.
    mapping(address => uint256) public unbondAvailableAt;
    mapping(address => PendingSlash) public pendingSlash;
    /// @notice Evidence references a guardian has vetoed. Spent forever.
    mapping(bytes32 => bool) public vetoedEvidence;

    event Bonded(address indexed witness, uint256 amount, uint8 roles, uint256 newTotal);
    event UnbondRequested(address indexed witness, uint256 requestedAt, uint256 availableAt);
    event UnbondCancelled(address indexed witness);
    event Withdrawn(address indexed witness, uint256 amount);
    event SlashProposed(
        address indexed witness,
        bytes32 indexed evidenceRef,
        uint256 executableAt,
        uint256 expiresAt,
        uint16 burnFractionBps,
        uint16 whistleblowerFractionBps,
        address rewardTo
    );
    event SlashVetoed(address indexed witness, bytes32 indexed evidenceRef, address indexed byGuardian);
    event SlashExpired(address indexed witness, bytes32 indexed evidenceRef);
    event Slashed(
        address indexed witness,
        uint256 burned,
        address indexed rewardedTo,
        uint256 rewarded,
        bytes32 evidenceRef
    );
    event ArbiterUpdated(address indexed previousArbiter, address indexed newArbiter);
    event GuardianUpdated(address indexed previousGuardian, address indexed newGuardian);
    event MinBondUpdated(uint256 previousMinBond, uint256 newMinBond);
    event UnbondDelayUpdated(uint256 previousDelay, uint256 newDelay);

    error NotArbiter();
    error NotGuardian();
    error ZeroAmount();
    error ZeroAddress();
    error NoBond();
    error UnbondNotRequested();
    error UnbondStillDelayed(uint256 availableAt);
    error InvalidFractions();
    error TransferFailed();
    error UnbondDelayTooLong(uint256 maxDelay);
    error SlashTimelockTooShort(uint256 minTimelock);
    error SlashTimelockTooLong(uint256 maxTimelock);
    error SlashAlreadyPending();
    error NoSlashPending();
    error SlashNotYetExecutable(uint256 executableAt);
    error SlashProposalExpired(uint256 expiredAt);
    error SlashProposalNotExpired(uint256 expiresAt);
    error EvidenceVetoed();
    error SlashPendingBlocksWithdrawal();

    modifier onlyArbiter() {
        if (msg.sender != arbiter) revert NotArbiter();
        _;
    }

    modifier onlyGuardian() {
        if (msg.sender != guardian) revert NotGuardian();
        _;
    }

    constructor(
        address _bondToken,
        address _arbiter,
        address _guardian,
        address _treasury,
        uint256 _minBond,
        uint256 _unbondDelaySeconds,
        uint256 _slashTimelockSeconds
    ) {
        if (_unbondDelaySeconds > MAX_UNBOND_DELAY_SECONDS) {
            revert UnbondDelayTooLong(MAX_UNBOND_DELAY_SECONDS);
        }
        if (_slashTimelockSeconds < MIN_SLASH_TIMELOCK_SECONDS) {
            revert SlashTimelockTooShort(MIN_SLASH_TIMELOCK_SECONDS);
        }
        if (_slashTimelockSeconds > MAX_SLASH_TIMELOCK_SECONDS) {
            revert SlashTimelockTooLong(MAX_SLASH_TIMELOCK_SECONDS);
        }
        // A zero guardian would make every veto impossible and quietly restore
        // the unilateral arbiter this redesign exists to remove.
        if (_arbiter == address(0) || _guardian == address(0)) revert ZeroAddress();
        bondToken = IERC20(_bondToken);
        arbiter = _arbiter;
        guardian = _guardian;
        treasury = _treasury;
        minBond = _minBond;
        unbondDelaySeconds = _unbondDelaySeconds;
        slashTimelockSeconds = _slashTimelockSeconds;
    }

    // ── bonding ──────────────────────────────────────────────────────────

    /// @notice Bond `amount` of `bondToken`, adding `roles` (a bitmask of
    ///         ROLE_ORDERING / ROLE_RECOMPUTE) to the caller's existing
    ///         roles. Permissionless: no admission check beyond the ERC20
    ///         transfer succeeding -- eligibility (amount >= minBond) is an
    ///         OFF-CHAIN concern (`inga.stake`'s eligible-witnesses reads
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
        delete unbondAvailableAt[msg.sender];
        if (!bondToken.transferFrom(msg.sender, address(this), amount)) revert TransferFailed();
        emit Bonded(msg.sender, amount, roles, b.amount);
    }

    /// @notice Start the unbonding clock. Does not move funds -- see
    ///         `withdraw`. Equivocation evidence about the caller's most
    ///         recent active epoch can still be filed and slashed during
    ///         the delay (ADR-2607994000 Decision #6 -- no escaping with the
    ///         stake right after misbehaving).
    ///
    ///         The maturity deadline is SNAPSHOT here. Once you have started
    ///         leaving, no later `updateUnbondDelay` can push your exit
    ///         further away (ADR-2608055000 I5).
    function requestUnbond() external {
        if (bonds[msg.sender].amount == 0) revert NoBond();
        uint256 availableAt = block.timestamp + unbondDelaySeconds;
        unbondRequestedAt[msg.sender] = block.timestamp;
        unbondAvailableAt[msg.sender] = availableAt;
        emit UnbondRequested(msg.sender, block.timestamp, availableAt);
    }

    /// @notice Cancel a pending unbond request -- the witness keeps its
    ///         bond and stays eligible without needing to re-bond funds it
    ///         never actually withdrew.
    function cancelUnbond() external {
        if (unbondRequestedAt[msg.sender] == 0) revert UnbondNotRequested();
        delete unbondRequestedAt[msg.sender];
        delete unbondAvailableAt[msg.sender];
        emit UnbondCancelled(msg.sender);
    }

    /// @notice Withdraw the caller's ENTIRE bond once the snapshot deadline
    ///         has passed. Removes the bond record and role membership
    ///         entirely (a partial-amount withdrawal while remaining a
    ///         witness is not supported -- a witness that wants to reduce its
    ///         bond unbonds fully then re-bonds the smaller amount).
    ///
    ///         Blocked while a slash is pending, otherwise the timelock that
    ///         makes slashing non-unilateral would also make it unenforceable.
    ///         That block is bounded: `SLASH_EXECUTION_WINDOW` elapses and
    ///         anyone may `expireSlash`.
    function withdraw() external {
        if (pendingSlash[msg.sender].executableAt != 0) revert SlashPendingBlocksWithdrawal();
        uint256 requestedAt = unbondRequestedAt[msg.sender];
        if (requestedAt == 0) revert UnbondNotRequested();
        uint256 availableAt = unbondAvailableAt[msg.sender];
        if (block.timestamp < availableAt) revert UnbondStillDelayed(availableAt);
        uint256 amount = bonds[msg.sender].amount;
        if (amount == 0) revert NoBond();
        delete bonds[msg.sender];
        delete unbondRequestedAt[msg.sender];
        delete unbondAvailableAt[msg.sender];
        if (!bondToken.transfer(msg.sender, amount)) revert TransferFailed();
        emit Withdrawn(msg.sender, amount);
    }

    // ── slashing: propose → (veto | wait) → execute ──────────────────────

    /// @notice Record a slash CLAIM against `witness`. Moves no funds. The
    ///         `evidenceRef` (a content hash of the off-chain-verified
    ///         equivocation evidence `inga.stake/verify-equivocation-evidence`
    ///         checked) is emitted HERE, at proposal time, so the proof is
    ///         public before the money moves rather than after.
    ///
    ///         Fractions must sum to exactly 10000 (100.00%), matching
    ///         `inga.stake/slash`'s invariant.
    function proposeSlash(
        address witness,
        uint16 burnFractionBps,
        uint16 whistleblowerFractionBps,
        address rewardTo,
        bytes32 evidenceRef
    ) external onlyArbiter {
        if (uint256(burnFractionBps) + uint256(whistleblowerFractionBps) != 10000) revert InvalidFractions();
        if (bonds[witness].amount == 0) revert NoBond();
        if (pendingSlash[witness].executableAt != 0) revert SlashAlreadyPending();
        if (vetoedEvidence[evidenceRef]) revert EvidenceVetoed();

        // Lossless: the constructor bounds slashTimelockSeconds to 30 days, so
        // this sum cannot approach 2**64. See MAX_SLASH_TIMELOCK_SECONDS.
        // forge-lint: disable-next-line(unsafe-typecast)
        uint64 executableAt = uint64(block.timestamp + slashTimelockSeconds);
        pendingSlash[witness] = PendingSlash({
            burnFractionBps: burnFractionBps,
            whistleblowerFractionBps: whistleblowerFractionBps,
            rewardTo: rewardTo,
            evidenceRef: evidenceRef,
            executableAt: executableAt
        });
        emit SlashProposed(
            witness,
            evidenceRef,
            executableAt,
            executableAt + SLASH_EXECUTION_WINDOW,
            burnFractionBps,
            whistleblowerFractionBps,
            rewardTo
        );
    }

    /// @notice Cancel a pending slash. Guardian only -- a key that can stop a
    ///         confiscation but can never start one. The evidence reference is
    ///         spent: re-proposing the same claim is refused, so a veto is a
    ///         decision rather than a delay the arbiter resubmits past.
    function vetoSlash(address witness) external onlyGuardian {
        PendingSlash memory p = pendingSlash[witness];
        if (p.executableAt == 0) revert NoSlashPending();
        delete pendingSlash[witness];
        vetoedEvidence[p.evidenceRef] = true;
        emit SlashVetoed(witness, p.evidenceRef, msg.sender);
    }

    /// @notice Execute a matured, un-vetoed slash: remove `witness`'s ENTIRE
    ///         bond, splitting it between `treasury` (the burn-equivalent
    ///         destination) and `rewardTo` (the whistleblower).
    ///
    ///         Callable by ANYONE. The decision was made at proposal time and
    ///         survived the guardian's window; who submits the transaction
    ///         that carries it out is not a further discretion worth holding.
    function executeSlash(address witness) external {
        PendingSlash memory p = pendingSlash[witness];
        if (p.executableAt == 0) revert NoSlashPending();
        if (block.timestamp < p.executableAt) revert SlashNotYetExecutable(p.executableAt);
        uint256 expiresAt = uint256(p.executableAt) + SLASH_EXECUTION_WINDOW;
        if (block.timestamp > expiresAt) revert SlashProposalExpired(expiresAt);

        uint256 amount = bonds[witness].amount;
        if (amount == 0) revert NoBond();
        uint256 reward = (amount * p.whistleblowerFractionBps) / 10000;
        uint256 burned = amount - reward;

        delete bonds[witness];
        delete unbondRequestedAt[witness];
        delete unbondAvailableAt[witness];
        delete pendingSlash[witness];

        if (burned > 0) {
            if (!bondToken.transfer(treasury, burned)) revert TransferFailed();
        }
        if (reward > 0 && p.rewardTo != address(0)) {
            if (!bondToken.transfer(p.rewardTo, reward)) revert TransferFailed();
        }
        emit Slashed(witness, burned, p.rewardTo, reward, p.evidenceRef);
    }

    /// @notice Clear a proposal nobody executed in time. Callable by anyone,
    ///         and deliberately so: a pending slash blocks `withdraw`, so if
    ///         only the arbiter could clear it, an accusation it never intends
    ///         to execute would be an indefinite freeze -- I5 defeated through
    ///         the slashing door instead of the delay door.
    ///
    ///         This bounds ONE proposal, not a sequence of them. See the
    ///         contract docstring: an arbiter willing to keep re-proposing can
    ///         still hold a witness in indefinitely, and no arrangement of
    ///         these functions fixes that -- only being able to check the
    ///         proof does.
    function expireSlash(address witness) external {
        PendingSlash memory p = pendingSlash[witness];
        if (p.executableAt == 0) revert NoSlashPending();
        uint256 expiresAt = uint256(p.executableAt) + SLASH_EXECUTION_WINDOW;
        if (block.timestamp <= expiresAt) revert SlashProposalNotExpired(expiresAt);
        delete pendingSlash[witness];
        emit SlashExpired(witness, p.evidenceRef);
    }

    // ── views ────────────────────────────────────────────────────────────

    /// @notice Read a witness's current bond amount and role bitmask.
    function bondOf(address witness) external view returns (uint256 amount, uint8 roles) {
        BondRecord storage b = bonds[witness];
        return (b.amount, b.roles);
    }

    /// @notice Does `witness` hold `role` (ROLE_ORDERING/ROLE_RECOMPUTE)?
    function hasRole(address witness, uint8 role) external view returns (bool) {
        return (bonds[witness].roles & role) == role;
    }

    // ── governed configuration ───────────────────────────────────────────
    // The same stake-weighted-quorum-vote governance ADR-2607994000 Decision
    // #8 describes for min-bond/unbond-delay is expected to call these through
    // whatever `arbiter` currently is (a single operator address today, a
    // multisig/governance contract once real independent witnesses exist).

    function updateArbiter(address newArbiter) external onlyArbiter {
        if (newArbiter == address(0)) revert ZeroAddress();
        emit ArbiterUpdated(arbiter, newArbiter);
        arbiter = newArbiter;
    }

    /// @notice Rotate the guardian. GUARDIAN only, never the arbiter: a check
    ///         the checked party can remove is not a check.
    function updateGuardian(address newGuardian) external onlyGuardian {
        if (newGuardian == address(0)) revert ZeroAddress();
        emit GuardianUpdated(guardian, newGuardian);
        guardian = newGuardian;
    }

    function updateMinBond(uint256 newMinBond) external onlyArbiter {
        emit MinBondUpdated(minBond, newMinBond);
        minBond = newMinBond;
    }

    /// @notice Change the unbonding delay for FUTURE requests. Bounded by
    ///         `MAX_UNBOND_DELAY_SECONDS`, and requests already in flight keep
    ///         the deadline snapshot at `requestUnbond` (ADR-2608055000 I5).
    function updateUnbondDelay(uint256 newDelaySeconds) external onlyArbiter {
        if (newDelaySeconds > MAX_UNBOND_DELAY_SECONDS) {
            revert UnbondDelayTooLong(MAX_UNBOND_DELAY_SECONDS);
        }
        emit UnbondDelayUpdated(unbondDelaySeconds, newDelaySeconds);
        unbondDelaySeconds = newDelaySeconds;
    }
}
