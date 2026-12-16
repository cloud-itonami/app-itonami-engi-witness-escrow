<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-engi-witness-escrow — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-engi-witness-escrow-v1`
- **Display Name**: Engi Witness Escrow Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `engiWitnessEscrowToRepositoryAnchor` -> `gov.RepositoryAnchor`, `engiWitnessEscrowToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 1 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `WitnessBond` (PK: `entityId`) — An on-chain collateral bond posted by a witness operator to participate in engi/L1 consensus. Bonds must meet or exceed minBond and are subject to an unbonding delay before withdra
- `WitnessRole` (PK: `entityId`) — A bitmask record of operational roles granted to a witness, including ROLE_ORDERING and ROLE_RECOMPUTE per ADR-2607995000 §5 unified witness market.
- `EquivocationEvidence` (PK: `entityId`) — A cryptographic proof of witness equivocation (conflicting L1 attestations) detected via detect-equivocation or verify-equivocation-evidence.
- `ArbiterDecision` (PK: `entityId`) — An arbiter-gated ruling on whether to execute slashing against a witness bond, per the ADR-2607994000 arbiter-gated equivocation slashing flow.
- `SlashDistribution` (PK: `entityId`) — A record of how slashed collateral is split between a burn-equivalent treasury destination and a whistleblower reward, per the escrow contract's slash function.
- `LivenessDrop` (PK: `entityId`) — A record of a witness being dropped from the active set due to liveness failure, triggering automatic unbonding per the liveness-drop function.
