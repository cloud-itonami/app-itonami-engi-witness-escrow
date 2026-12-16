import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace requestUnbond {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    bondAmount: {
      displayName: 'BondAmount';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    bondedAt: {
      displayName: 'BondedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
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
    entityId: {
      displayName: 'EntityId';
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
    minBondThreshold: {
      displayName: 'MinBondThreshold';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    unbondAvailableAt: {
      displayName: 'UnbondAvailableAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    unbondRequestedAt: {
      displayName: 'UnbondRequestedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
   * Initiates the unbonding delay for an active witness bond, setting the unbondAvailableAt timestamp per the contract's unbonding period.
   */
  export interface Params {
    readonly bondAmount: ActionParam.PrimitiveType<'double'>;

    readonly bondedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly minBondThreshold: ActionParam.PrimitiveType<'double'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly unbondAvailableAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly unbondRequestedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiates the unbonding delay for an active witness bond, setting the unbondAvailableAt timestamp per the contract's unbonding period.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: requestUnbond.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<requestUnbond.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Initiates the unbonding delay for an active witness bond, setting the unbondAvailableAt timestamp per the contract's unbonding period.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"double">} bondAmount
 * @param {ActionParam.PrimitiveType<"timestamp">} [bondedAt]
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} minBondThreshold
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [unbondAvailableAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [unbondRequestedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface requestUnbond extends ActionDefinition<requestUnbond.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'requestUnbond';
    description: "Initiates the unbonding delay for an active witness bond, setting the unbondAvailableAt timestamp per the contract's unbonding period.";
    displayName: 'Request Unbond';
    modifiedEntities: {
      WitnessBond: {
        created: true;
        modified: false;
      };
    };
    parameters: requestUnbond.ParamsDefinition;
    rid: 'ri.action.request-unbond';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'request-unbond';

    signatures: requestUnbond.Signatures;
  };
  apiName: 'requestUnbond';
  type: 'action';
  unsanitizedApiName: 'request-unbond';
  osdkMetadata: typeof $osdkMetadata;
}

export const requestUnbond: requestUnbond = {
  apiName: 'requestUnbond',
  type: 'action',
  unsanitizedApiName: 'request-unbond',
  osdkMetadata: $osdkMetadata,
};
