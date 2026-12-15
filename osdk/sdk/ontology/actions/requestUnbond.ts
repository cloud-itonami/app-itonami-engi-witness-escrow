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
      type: 'integer';
    };
    bondId: {
      displayName: 'BondId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bondTimestamp: {
      displayName: 'BondTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    distributionId: {
      displayName: 'DistributionId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    isActive: {
      displayName: 'IsActive';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    unbondAvailable: {
      displayName: 'UnbondAvailable';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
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
   * Initiates the unbonding delay period for a witness's bonded collateral.
   */
  export interface Params {
    readonly bondAmount: ActionParam.PrimitiveType<'integer'>;

    readonly bondId: ActionParam.PrimitiveType<'string'>;

    readonly bondTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly distributionId?: ActionParam.PrimitiveType<'string'> | null;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isActive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly unbondAvailable?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly unbondRequestedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiates the unbonding delay period for a witness's bonded collateral.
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
 * Initiates the unbonding delay period for a witness's bonded collateral.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} bondAmount
 * @param {ActionParam.PrimitiveType<"string">} bondId
 * @param {ActionParam.PrimitiveType<"timestamp">} bondTimestamp
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} [distributionId]
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isActive]
 * @param {ActionParam.PrimitiveType<"boolean">} [unbondAvailable]
 * @param {ActionParam.PrimitiveType<"timestamp">} [unbondRequestedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface requestUnbond extends ActionDefinition<requestUnbond.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'requestUnbond';
    description: "Initiates the unbonding delay period for a witness's bonded collateral.";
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
