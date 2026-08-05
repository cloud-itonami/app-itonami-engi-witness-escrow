# engi-witness-escrow

**External-collateral bond/slash custody for engi/L1 witnesses** —
implements the design in
[ADR-2607994000](https://github.com/com-junkawasaki/root/blob/main/90-docs/adr/2607994000-engi-l1-permissionless-staking-equivocation-slashing.md)
(`com-junkawasaki/root`): permissionless staking (bond ≥ `minBond`, no
existing-witness vote), a role bitmask (`ROLE_ORDERING`/`ROLE_RECOMPUTE`,
[ADR-2607995000](https://github.com/com-junkawasaki/root/blob/main/90-docs/adr/2607995000-kotoba-three-sphere-economy.md)
§5's unified witness market), an unbonding delay, and arbiter-gated
equivocation slashing split between a burn-equivalent treasury destination
and a whistleblower reward.

`kotoba-lang/engi`'s `src/engi/stake.cljc` already implements and tests
this exact shape off-chain (`{witness-did -> {:amount N :roles #{...}}}`,
`detect-equivocation`/`verify-equivocation-evidence`, `slash`,
`liveness-drop`, `request-unbond`/`unbond-available?`). This contract is
the on-chain custody half that off-chain design was written to plug into
later ("`engi.stake` consumes an already-verified `{witness-did ->
bonded-amount}` map, agnostic to its source").

## Honest scope of this repo

**This is a local-test-only design exercise.** It is not deployed to any
real network (mainnet, testnet, or otherwise) as part of this work, and
holds no real funds anywhere. Deploying a contract that custodies real
third-party money is a separate, higher-stakes decision requiring its own
explicit review — this repo exists so that decision, if and when it's
made, starts from a reviewed, tested design rather than nothing.

Specific design choices worth being upfront about:

- **This contract cannot decide truth, and does not pretend to.** EVM's
  native `ecrecover` is secp256k1-only, so re-verifying an Ed25519
  (`did:key`) equivocation proof on-chain still needs a precompile or
  library this v1 doesn't take on. `evidenceRef` is an opaque `bytes32`
  pointer to evidence `inga.stake/verify-equivocation-evidence` checked
  OFF-chain. What the contract does instead is make acting on a claim
  non-unilateral and non-instant — see below.
- **"Burn" moves funds to a configured `treasury` address**, not a true
  burn sink — a generic ERC20 (USDC) has no burn function this contract
  can call, so "removed from circulation" is approximated as "moved to a
  designated, separately-governed address."
- **`arbiter` is a single address today**, updatable later to a
  multisig/governance contract without redeploying or requiring bond
  holders to re-bond. `guardian` is separate and rotates itself.

## Rewritten 2026-08-05 — no key confiscates alone (ADR-2608055000 G3/G4)

An audit of the slash design against its own stated goal — that an honest
participant cannot lose property — found this contract failing two of the
five invariants it is supposed to uphold.

**I4, no adjudicator exists.** `slash()` was `onlyArbiter`, took an
`evidenceRef` it never checked, and moved the whole bond in one call. One
key could confiscate anyone's collateral with no proof, no delay, and no
way to object.

**I5, the exit cannot be blocked.** `updateUnbondDelay()` had no upper
bound and applied retroactively, so one call could freeze every bond
holder out of their own funds permanently.

What replaced them:

| | |
|---|---|
| `proposeSlash` → `executeSlash` | Two steps with a timelock between. The evidence reference is emitted at PROPOSAL time, so the claim is public before the money moves rather than after. |
| `guardian` | A key that can `vetoSlash` but can never propose one. Neither key alone confiscates. It rotates ITSELF — a check the checked party can remove is not a check. |
| vetoed evidence is spent | The same `evidenceRef` cannot be re-proposed, so a veto is a decision, not a speed bump the arbiter resubmits past. |
| `expireSlash`, callable by anyone | A pending slash blocks `withdraw`, so an accusation nobody executes would be an indefinite freeze — I5 through the slashing door. |
| `MAX_UNBOND_DELAY_SECONDS` | Immutable, not governable. A governable bound is not a bound. |
| deadline snapshot at `requestUnbond` | Raising the delay cannot extend a withdrawal already in flight. |
| `MIN`/`MAX_SLASH_TIMELOCK_SECONDS` | A timelock too short to notice is unilateral confiscation with extra steps; one too long is an unbounded freeze. |

**This is forced delay, forced publicity, and split authority — not
adjudication, and no deployment may describe it as such.** The real fix is
verifying the proof itself on-chain (an Ed25519 precompile over
`inga.stake`'s evidence, or an `inga` quorum certificate), at which point
`arbiter` and `guardian` should both DISAPPEAR rather than be narrowed.

### The freeze that is still open

`expireSlash` bounds any **single** proposal. It does not bound a
**sequence**: an arbiter willing to keep re-proposing — with a fresh
`evidenceRef` each time, which costs it nothing — can keep a bonded witness
from exiting indefinitely, roughly `slashTimelockSeconds +
SLASH_EXECUTION_WINDOW` per cycle. A guardian can veto each one, but only if
it is present and willing every cycle.

No arrangement of these functions closes that. Any bond that can be slashed
can be frozen by an accusation, and the only thing that makes an accusation
accountable is being able to **check** it — exactly what this contract
cannot do. It is I4 seen from the other side, it resolves with the same fix,
and until then bonding here means trusting the arbiter not to do it. That
belongs in front of anyone deciding to bond, not in a post-mortem.

`forge lint` earned its keep here: it flagged the `uint64(block.timestamp +
slashTimelockSeconds)` cast, and chasing that turned up a real hole — with
no upper bound on the timelock, a large enough value truncates into the
past and makes every proposal instantly executable, the timelock defeating
itself. `MAX_SLASH_TIMELOCK_SECONDS` closes it and
`test_g3_aTimelockNearUint64OverflowIsRefusedRatherThanTruncated` pins it.

The four remaining `block-timestamp` lint warnings are inherent to a
timelock: the comparisons are load-bearing, and at day-scale windows a
validator's few seconds of timestamp latitude cannot move an outcome.

## Layout

```
src/EngiWitnessEscrow.sol   the contract: bond/requestUnbond/cancelUnbond/
                            withdraw + proposeSlash/vetoSlash/executeSlash/
                            expireSlash + bondOf/hasRole + governed config
                            (updateArbiter/updateMinBond/updateUnbondDelay,
                            arbiter; updateGuardian, guardian only).
test/EngiWitnessEscrow.t.sol  42 tests (Foundry/forge-std): bonding,
                            accumulation, role bitmask, the unbonding
                            delay (before/after/cancel), the G4 exit
                            guarantees (ceiling, no retroactive extension),
                            the G3 slash lifecycle (propose moves nothing,
                            timelock, anyone may execute, guardian veto,
                            spent evidence, expiry unblocks withdrawal,
                            neither key acts alone), and config updates.
test/mocks/MockERC20.sol   minimal ERC20 test double (mint-on-demand),
                            never deployed for real -- test-only.
```

## Testing

```bash
forge test        # all 42 tests, entirely on Foundry's local EVM
forge test -vvvv  # full call traces
forge build        # compile, surface lint warnings
```

No network access, no real chain, no real funds anywhere in this loop.

## Foundry

Built with [Foundry](https://book.getfoundry.sh/) (forge/cast/anvil).
`forge build` / `forge test` / `forge fmt` work as usual; there is no
deploy script checked in (see "Honest scope" above — deployment is
explicitly out of scope for this repo today).
