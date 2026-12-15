import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace detectEquivocation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    blockNumber: {
      displayName: 'BlockNumber';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    decisionId: {
      displayName: 'DecisionId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    detectedAt: {
      displayName: 'DetectedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    evidenceHash: {
      displayName: 'EvidenceHash';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    evidenceId: {
      displayName: 'EvidenceId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isVerified: {
      displayName: 'IsVerified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    witnessDid: {
      displayName: 'WitnessDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Records an equivocation detection event with cryptographic evidence hash.
   */
  export interface Params {
    readonly blockNumber?: ActionParam.PrimitiveType<'integer'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly decisionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly detectedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly evidenceHash: ActionParam.PrimitiveType<'string'>;

    readonly evidenceId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isVerified?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Records an equivocation detection event with cryptographic evidence hash.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: detectEquivocation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<detectEquivocation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Records an equivocation detection event with cryptographic evidence hash.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [blockNumber]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} [decisionId]
 * @param {ActionParam.PrimitiveType<"timestamp">} detectedAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} evidenceHash
 * @param {ActionParam.PrimitiveType<"string">} evidenceId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isVerified]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface detectEquivocation extends ActionDefinition<detectEquivocation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'detectEquivocation';
    description: 'Records an equivocation detection event with cryptographic evidence hash.';
    displayName: 'Detect Equivocation';
    modifiedEntities: {
      EquivocationEvidence: {
        created: true;
        modified: false;
      };
    };
    parameters: detectEquivocation.ParamsDefinition;
    rid: 'ri.action.detect-equivocation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'detect-equivocation';

    signatures: detectEquivocation.Signatures;
  };
  apiName: 'detectEquivocation';
  type: 'action';
  unsanitizedApiName: 'detect-equivocation';
  osdkMetadata: typeof $osdkMetadata;
}

export const detectEquivocation: detectEquivocation = {
  apiName: 'detectEquivocation',
  type: 'action',
  unsanitizedApiName: 'detect-equivocation',
  osdkMetadata: $osdkMetadata,
};
