import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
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

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objWitnessBond = defineObject({
  apiName: "WitnessBond",
  displayName: "Witness Bond",
  pluralDisplayName: "Witness Bonds",
  description: "An on-chain collateral bond posted by a witness operator to participate in engi/L1 consensus. Bonds must meet or exceed minBond and are subject to an unbonding delay before withdra",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    bondAmount: dbl(),
    minBondThreshold: dbl(),
    bondedAt: ts(),
    unbondRequestedAt: ts(),
    unbondAvailableAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objWitnessRole = defineObject({
  apiName: "WitnessRole",
  displayName: "Witness Role Assignment",
  pluralDisplayName: "Witness Role Assignments",
  description: "A bitmask record of operational roles granted to a witness, including ROLE_ORDERING and ROLE_RECOMPUTE per ADR-2607995000 §5 unified witness market.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    roleMask: int(),
    grantedAt: ts(),
    revokedAt: ts(),
    isActive: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objEquivocationEvidence = defineObject({
  apiName: "EquivocationEvidence",
  displayName: "Equivocation Evidence",
  pluralDisplayName: "Equivocation Evidences",
  description: "A cryptographic proof of witness equivocation (conflicting L1 attestations) detected via detect-equivocation or verify-equivocation-evidence.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    evidenceDigest: str(),
    conflictingAttestationA: str(),
    conflictingAttestationB: str(),
    detectedAt: ts(),
    isVerified: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objArbiterDecision = defineObject({
  apiName: "ArbiterDecision",
  displayName: "Arbiter Decision",
  pluralDisplayName: "Arbiter Decisions",
  description: "An arbiter-gated ruling on whether to execute slashing against a witness bond, per the ADR-2607994000 arbiter-gated equivocation slashing flow.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    evidenceEntityId: str(),
    decision: str(),
    slashAmount: dbl(),
    decidedAt: ts(),
    isExecuted: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSlashDistribution = defineObject({
  apiName: "SlashDistribution",
  displayName: "Slash Distribution",
  pluralDisplayName: "Slash Distributions",
  description: "A record of how slashed collateral is split between a burn-equivalent treasury destination and a whistleblower reward, per the escrow contract's slash function.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    totalSlashed: dbl(),
    treasuryAmount: dbl(),
    whistleblowerAmount: dbl(),
    whistleblowerDid: str(),
    distributedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLivenessDrop = defineObject({
  apiName: "LivenessDrop",
  displayName: "Liveness Drop",
  pluralDisplayName: "Liveness Drops",
  description: "A record of a witness being dropped from the active set due to liveness failure, triggering automatic unbonding per the liveness-drop function.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    witnessDid: str(),
    missedEpoch: int(),
    consecutiveMisses: int(),
    droppedAt: ts(),
    bondSlashed: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBondHoldsRole = defineLink({
  apiName: "bondHoldsRole",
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
  manyForeignKeyProperty: "entityId",
});

export const linkEvidenceSupportsDecision = defineLink({
  apiName: "evidenceSupportsDecision",
  one: {
    object: objEquivocationEvidence,
    metadata: {
      apiName: "decisions",
      displayName: "decisions",
      pluralDisplayName: "decisions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objArbiterDecision,
    metadata: {
      apiName: "supportingEvidence",
      displayName: "supportingEvidence",
      pluralDisplayName: "supportingEvidence",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDecisionTriggersDistribution = defineLink({
  apiName: "decisionTriggersDistribution",
  one: {
    object: objArbiterDecision,
    metadata: {
      apiName: "distributions",
      displayName: "distributions",
      pluralDisplayName: "distributions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSlashDistribution,
    metadata: {
      apiName: "triggeringDecision",
      displayName: "triggeringDecision",
      pluralDisplayName: "triggeringDecision",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBondAccusedByEvidence = defineLink({
  apiName: "bondAccusedByEvidence",
  one: {
    object: objWitnessBond,
    metadata: {
      apiName: "evidenceRecords",
      displayName: "evidenceRecords",
      pluralDisplayName: "evidenceRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objEquivocationEvidence,
    metadata: {
      apiName: "accusedBond",
      displayName: "accusedBond",
      pluralDisplayName: "accusedBond",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBondDroppedByLiveness = defineLink({
  apiName: "bondDroppedByLiveness",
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
      apiName: "droppedBond",
      displayName: "droppedBond",
      pluralDisplayName: "droppedBond",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "engiWitnessEscrowToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "engiWitnessEscrowGovernedRecords",
      displayName: "engiWitnessEscrowGovernedRecords",
      pluralDisplayName: "engiWitnessEscrowGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessBond,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "engiWitnessEscrowToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "engiWitnessEscrowDomainItems",
      displayName: "engiWitnessEscrowDomainItems",
      pluralDisplayName: "engiWitnessEscrowDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessBond,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterWitnessBond = defineCreateObjectAction({
  objectType: objWitnessBond,
  apiName: "register-witness-bond",
  displayName: "Register Witness Bond",
  description: "Posts a new collateral bond for a witness operator, enforcing minBond threshold and creating the initial WitnessRole assignment with default role mask.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    witnessDid: reqStr(),
    bondAmount: reqDbl(),
    minBondThreshold: reqDbl(),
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
  description: "Grants or updates a role bitmask (ROLE_ORDERING, ROLE_RECOMPUTE) to an active witness bond holder per the unified witness market governance.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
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
  description: "Records a detected equivocation event by comparing conflicting L1 attestations and computing the evidence digest for on-chain verification.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    witnessDid: reqStr(),
    evidenceDigest: reqStr(),
    conflictingAttestationA: reqStr(),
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
  description: "Executes arbiter-approved slashing by splitting the slashed collateral between the burn-equivalent treasury and the whistleblower reward address.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    witnessDid: reqStr(),
    totalSlashed: reqDbl(),
    treasuryAmount: reqDbl(),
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
  description: "Records a witness being dropped from the active set due to consecutive missed epochs, triggering the unbonding lifecycle.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    witnessDid: reqStr(),
    missedEpoch: reqInt(),
    consecutiveMisses: reqInt(),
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
  description: "Initiates the unbonding delay for an active witness bond, setting the unbondAvailableAt timestamp per the contract's unbonding period.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    witnessDid: reqStr(),
    bondAmount: reqDbl(),
    minBondThreshold: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
