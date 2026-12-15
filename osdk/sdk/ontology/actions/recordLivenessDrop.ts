import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordLivenessDrop {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    bondForfeited: {
      displayName: 'BondForfeited';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    bondId: {
      displayName: 'BondId';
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
    droppedAt: {
      displayName: 'DroppedAt';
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
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    forfeitedAmount: {
      displayName: 'ForfeitedAmount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    livenessDropId: {
      displayName: 'LivenessDropId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    missedEpochs: {
      displayName: 'MissedEpochs';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
   * Records a witness being dropped from the active set due to consecutive missed epochs.
   */
  export interface Params {
    readonly bondForfeited?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly bondId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly droppedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly forfeitedAmount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly livenessDropId: ActionParam.PrimitiveType<'string'>;

    readonly missedEpochs: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Records a witness being dropped from the active set due to consecutive missed epochs.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordLivenessDrop.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordLivenessDrop.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Records a witness being dropped from the active set due to consecutive missed epochs.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [bondForfeited]
 * @param {ActionParam.PrimitiveType<"string">} [bondId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"timestamp">} droppedAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} [forfeitedAmount]
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} livenessDropId
 * @param {ActionParam.PrimitiveType<"integer">} missedEpochs
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface recordLivenessDrop extends ActionDefinition<recordLivenessDrop.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordLivenessDrop';
    description: 'Records a witness being dropped from the active set due to consecutive missed epochs.';
    displayName: 'Record Liveness Drop';
    modifiedEntities: {
      LivenessDrop: {
        created: true;
        modified: false;
      };
    };
    parameters: recordLivenessDrop.ParamsDefinition;
    rid: 'ri.action.record-liveness-drop';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-liveness-drop';

    signatures: recordLivenessDrop.Signatures;
  };
  apiName: 'recordLivenessDrop';
  type: 'action';
  unsanitizedApiName: 'record-liveness-drop';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordLivenessDrop: recordLivenessDrop = {
  apiName: 'recordLivenessDrop',
  type: 'action',
  unsanitizedApiName: 'record-liveness-drop',
  osdkMetadata: $osdkMetadata,
};
