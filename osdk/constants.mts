export const REPO_FULL_NAME = "cloud-itonami/app-itonami-engi-witness-escrow" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-engi-witness-escrow-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.engiwitnessescrow" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiEngiWitnessEscrow" as const;
export const ONTOLOGY_DISPLAY_NAME = "Engi Witness Escrow Ontology" as const;
export const ONTOLOGY_SUMMARY = "On-chain bond/slash custody ontology for engi/L1 witnesses covering permissionless staking, role bitmask governance, equivocation detection, arbiter-gated slashing, and unbonding lifecycle." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "engiWitnessEscrowToRepositoryAnchor",
    "fromObject": "WitnessBond",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "engiWitnessEscrowToCanonicalParent",
    "fromObject": "WitnessBond",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 1 as const;
export const SDK_PACKAGE_NAME = "@itonami/engi-witness-escrow-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "WitnessBond": "entityId",
  "WitnessRole": "entityId",
  "EquivocationEvidence": "entityId",
  "ArbiterDecision": "entityId",
  "SlashDistribution": "entityId",
  "LivenessDrop": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "register-witness-bond": {
    "objectType": "WitnessBond",
    "primaryKey": "entityId"
  },
  "grant-witness-role": {
    "objectType": "WitnessRole",
    "primaryKey": "entityId"
  },
  "detect-equivocation": {
    "objectType": "EquivocationEvidence",
    "primaryKey": "entityId"
  },
  "execute-slash": {
    "objectType": "SlashDistribution",
    "primaryKey": "entityId"
  },
  "record-liveness-drop": {
    "objectType": "LivenessDrop",
    "primaryKey": "entityId"
  },
  "request-unbond": {
    "objectType": "WitnessBond",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
