export const REPO_FULL_NAME = "cloud-itonami/app-itonami-engi-witness-escrow" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-engi-witness-escrow-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.engiwitnessescrow" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiEngiWitnessEscrow" as const;
export const ONTOLOGY_DISPLAY_NAME = "Engi Witness Escrow Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for on-chain bond custody, role assignment, equivocation detection, and slashing of engi/L1 witnesses per ADR-2607994000." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/engi-witness-escrow-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "WitnessBond": "bondId",
  "WitnessRole": "roleAssignmentId",
  "EquivocationEvidence": "evidenceId",
  "SlashDistribution": "distributionId",
  "ArbiterDecision": "decisionId",
  "LivenessDrop": "livenessDropId"
} as const;
export const ACTION_BINDINGS = {
  "register-witness-bond": {
    "objectType": "WitnessBond",
    "primaryKey": "bondId"
  },
  "grant-witness-role": {
    "objectType": "WitnessRole",
    "primaryKey": "roleAssignmentId"
  },
  "detect-equivocation": {
    "objectType": "EquivocationEvidence",
    "primaryKey": "evidenceId"
  },
  "execute-slash": {
    "objectType": "SlashDistribution",
    "primaryKey": "distributionId"
  },
  "request-unbond": {
    "objectType": "WitnessBond",
    "primaryKey": "bondId"
  },
  "record-liveness-drop": {
    "objectType": "LivenessDrop",
    "primaryKey": "livenessDropId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
