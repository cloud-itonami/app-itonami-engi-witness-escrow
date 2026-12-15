import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-engi-witness-escrow under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objWitnessBond = defineObject({
  apiName: "WitnessBond",
  displayName: "Witness Bond",
  pluralDisplayName: "Witness Bonds",
  description: "An on-chain bond record representing a witness's staked collateral in the escrow contract.",
  primaryKeyPropertyApiName: "bondId",
  titlePropertyApiName: "bondId",
  implementsInterfaces: interfaceMapping,
  properties: {
    bondId: str(),
    witnessDid: str(),
    bondAmount: int(),
    bondTimestamp: ts(),
    unbondRequestedAt: ts(),
    unbondAvailable: bool(),
    isActive: bool(),
    distributionId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objWitnessRole = defineObject({
  apiName: "WitnessRole",
  displayName: "Witness Role Assignment",
  pluralDisplayName: "Witness Role Assignments",
  description: "A bitmask-based role assignment record for a witness, governing ordering and recompute permissions.",
  primaryKeyPropertyApiName: "roleAssignmentId",
  titlePropertyApiName: "roleAssignmentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    roleAssignmentId: str(),
    witnessDid: str(),
    roleMask: int(),
    grantedAt: ts(),
    revokedAt: ts(),
    hasOrdering: bool(),
    hasRecompute: bool(),
    bondId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objEquivocationEvidence = defineObject({
  apiName: "EquivocationEvidence",
  displayName: "Equivocation Evidence",
  pluralDisplayName: "Equivocation Evidences",
  description: "An on-chain record of detected equivocation by a witness, including signed conflicting attestations.",
  primaryKeyPropertyApiName: "evidenceId",
  titlePropertyApiName: "evidenceId",
  implementsInterfaces: interfaceMapping,
  properties: {
    evidenceId: str(),
    witnessDid: str(),
    evidenceHash: str(),
    detectedAt: ts(),
    isVerified: bool(),
    blockNumber: int(),
    decisionId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSlashDistribution = defineObject({
  apiName: "SlashDistribution",
  displayName: "Slash Distribution",
  pluralDisplayName: "Slash Distributions",
  description: "A record of how slashed funds are split between burn-equivalent treasury and whistleblower reward.",
  primaryKeyPropertyApiName: "distributionId",
  titlePropertyApiName: "distributionId",
  implementsInterfaces: interfaceMapping,
  properties: {
    distributionId: str(),
    evidenceId: str(),
    witnessDid: str(),
    totalSlashed: int(),
    treasuryAmount: int(),
    whistleblowerAmount: int(),
    whistleblowerDid: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objArbiterDecision = defineObject({
  apiName: "ArbiterDecision",
  displayName: "Arbiter Decision",
  pluralDisplayName: "Arbiter Decisions",
  description: "An arbiter-gated decision record authorizing or denying a slash or liveness-drop action.",
  primaryKeyPropertyApiName: "decisionId",
  titlePropertyApiName: "decisionId",
  implementsInterfaces: interfaceMapping,
  properties: {
    decisionId: str(),
    arbiterDid: str(),
    targetWitnessDid: str(),
    decisionType: str(),
    isApproved: bool(),
    decidedAt: ts(),
    justificationHash: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLivenessDrop = defineObject({
  apiName: "LivenessDrop",
  displayName: "Liveness Drop",
  pluralDisplayName: "Liveness Drops",
  description: "A record of a witness being dropped from the active set due to liveness failure.",
  primaryKeyPropertyApiName: "livenessDropId",
  titlePropertyApiName: "livenessDropId",
  implementsInterfaces: interfaceMapping,
  properties: {
    livenessDropId: str(),
    witnessDid: str(),
    missedEpochs: int(),
    droppedAt: ts(),
    bondForfeited: bool(),
    forfeitedAmount: int(),
    bondId: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBondAssignedRoles = defineLink({
  apiName: "bondAssignedRoles",
  one: {
    object: objWitnessBond,
    metadata: {
      apiName: "roleAssignments",
      displayName: "roleAssignments",
      pluralDisplayName: "roleAssignments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessRole,
    metadata: {
      apiName: "bondRecord",
      displayName: "bondRecord",
      pluralDisplayName: "bondRecord",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "bondId",
});

export const linkEvidenceTriggeredSlash = defineLink({
  apiName: "evidenceTriggeredSlash",
  one: {
    object: objEquivocationEvidence,
    metadata: {
      apiName: "slashDistributions",
      displayName: "slashDistributions",
      pluralDisplayName: "slashDistributions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSlashDistribution,
    metadata: {
      apiName: "triggeringEvidence",
      displayName: "triggeringEvidence",
      pluralDisplayName: "triggeringEvidence",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "evidenceId",
});

export const linkArbiterReviewedEvidence = defineLink({
  apiName: "arbiterReviewedEvidence",
  one: {
    object: objArbiterDecision,
    metadata: {
      apiName: "reviewedEvidences",
      displayName: "reviewedEvidences",
      pluralDisplayName: "reviewedEvidences",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objEquivocationEvidence,
    metadata: {
      apiName: "reviewingDecision",
      displayName: "reviewingDecision",
      pluralDisplayName: "reviewingDecision",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "decisionId",
});

export const linkBondSubjectToLiveness = defineLink({
  apiName: "bondSubjectToLiveness",
  one: {
    object: objWitnessBond,
    metadata: {
      apiName: "livenessDrops",
      displayName: "livenessDrops",
      pluralDisplayName: "livenessDrops",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLivenessDrop,
    metadata: {
      apiName: "bondRecord",
      displayName: "bondRecord",
      pluralDisplayName: "bondRecord",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "bondId",
});

export const linkSlashTargetedWitness = defineLink({
  apiName: "slashTargetedWitness",
  one: {
    object: objSlashDistribution,
    metadata: {
      apiName: "targetBond",
      displayName: "targetBond",
      pluralDisplayName: "targetBond",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessBond,
    metadata: {
      apiName: "slashDistributions",
      displayName: "slashDistributions",
      pluralDisplayName: "slashDistributions",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "distributionId",
});

export const actionRegisterWitnessBond = defineCreateObjectAction({
  objectType: objWitnessBond,
  apiName: "register-witness-bond",
  displayName: "Register Witness Bond",
  description: "Creates a new WitnessBond record when a witness stakes collateral meeting the minBond threshold.",
  status: "active",
  parameterConfiguration: {
    bondId: reqStr(),
    witnessDid: reqStr(),
    bondAmount: reqInt(),
    bondTimestamp: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionGrantWitnessRole = defineCreateObjectAction({
  objectType: objWitnessRole,
  apiName: "grant-witness-role",
  displayName: "Grant Witness Role",
  description: "Assigns a role bitmask (ORDERING/RECOMPUTE) to a witness based on governance vote.",
  status: "active",
  parameterConfiguration: {
    roleAssignmentId: reqStr(),
    witnessDid: reqStr(),
    roleMask: reqInt(),
    grantedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDetectEquivocation = defineCreateObjectAction({
  objectType: objEquivocationEvidence,
  apiName: "detect-equivocation",
  displayName: "Detect Equivocation",
  description: "Records an equivocation detection event with cryptographic evidence hash.",
  status: "active",
  parameterConfiguration: {
    evidenceId: reqStr(),
    witnessDid: reqStr(),
    evidenceHash: reqStr(),
    detectedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteSlash = defineCreateObjectAction({
  objectType: objSlashDistribution,
  apiName: "execute-slash",
  displayName: "Execute Slash",
  description: "Executes the arbiter-approved slash, distributing funds between treasury and whistleblower.",
  status: "active",
  parameterConfiguration: {
    distributionId: reqStr(),
    evidenceId: reqStr(),
    witnessDid: reqStr(),
    totalSlashed: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRequestUnbond = defineCreateObjectAction({
  objectType: objWitnessBond,
  apiName: "request-unbond",
  displayName: "Request Unbond",
  description: "Initiates the unbonding delay period for a witness's bonded collateral.",
  status: "active",
  parameterConfiguration: {
    bondId: reqStr(),
    witnessDid: reqStr(),
    bondAmount: reqInt(),
    bondTimestamp: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordLivenessDrop = defineCreateObjectAction({
  objectType: objLivenessDrop,
  apiName: "record-liveness-drop",
  displayName: "Record Liveness Drop",
  description: "Records a witness being dropped from the active set due to consecutive missed epochs.",
  status: "active",
  parameterConfiguration: {
    livenessDropId: reqStr(),
    witnessDid: reqStr(),
    missedEpochs: reqInt(),
    droppedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
