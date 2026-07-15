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

- **Slashing is arbiter-gated, not on-chain-signature-verified.**
  `engi.stake.cljc` already does real Ed25519 equivocation detection and
  verification OFF-chain — EVM's native `ecrecover` is secp256k1-only, so
  re-verifying an Ed25519 (`did:key`) signature on-chain would need an
  additional precompile/library this v1 doesn't take on, especially given
  the bootstrap state is "single operator" anyway (ADR-2607994000: Day 1
  arbiter == the operator). `evidence` is recorded as an opaque `bytes32`
  reference for audit, not re-checked on-chain.
- **"Burn" moves funds to a configured `treasury` address**, not a true
  burn sink — a generic ERC20 (USDC) has no burn function this contract
  can call, so "removed from circulation" is approximated as "moved to a
  designated, separately-governed address."
- **`arbiter` is a single address today**, updatable later to a
  multisig/governance contract without redeploying or requiring bond
  holders to re-bond.

## Layout

```
src/EngiWitnessEscrow.sol   the contract: bond/requestUnbond/cancelUnbond/
                            withdraw/slash/bondOf/hasRole + arbiter-gated
                            config (updateArbiter/updateMinBond/
                            updateUnbondDelay).
test/EngiWitnessEscrow.t.sol  21 tests (Foundry/forge-std): bonding,
                            accumulation, role bitmask, the unbonding
                            delay (before/after/cancel), slashing (split,
                            arbiter-only, fraction validation, clears
                            pending unbond, independent per-witness),
                            arbiter-gated config updates.
test/mocks/MockERC20.sol   minimal ERC20 test double (mint-on-demand),
                            never deployed for real -- test-only.
```

## Testing

```bash
forge test        # all 21 tests, entirely on Foundry's local EVM
forge test -vvvv  # full call traces
forge build        # compile, surface lint warnings
```

No network access, no real chain, no real funds anywhere in this loop.

## Foundry

Built with [Foundry](https://book.getfoundry.sh/) (forge/cast/anvil).
`forge build` / `forge test` / `forge fmt` work as usual; there is no
deploy script checked in (see "Honest scope" above — deployment is
explicitly out of scope for this repo today).
