import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace executeSlash {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    distributionId: {
      displayName: 'DistributionId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    totalSlashed: {
      displayName: 'TotalSlashed';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    treasuryAmount: {
      displayName: 'TreasuryAmount';
      multiplicity: false;
      nullable: true;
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
    whistleblowerAmount: {
      displayName: 'WhistleblowerAmount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    whistleblowerDid: {
      displayName: 'WhistleblowerDid';
      multiplicity: false;
      nullable: true;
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
   * Executes the arbiter-approved slash, distributing funds between treasury and whistleblower.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly distributionId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly evidenceId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly totalSlashed: ActionParam.PrimitiveType<'integer'>;

    readonly treasuryAmount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly whistleblowerAmount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly whistleblowerDid?: ActionParam.PrimitiveType<'string'> | null;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Executes the arbiter-approved slash, distributing funds between treasury and whistleblower.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: executeSlash.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<executeSlash.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Executes the arbiter-approved slash, distributing funds between treasury and whistleblower.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} distributionId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} evidenceId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} totalSlashed
 * @param {ActionParam.PrimitiveType<"integer">} [treasuryAmount]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"integer">} [whistleblowerAmount]
 * @param {ActionParam.PrimitiveType<"string">} [whistleblowerDid]
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface executeSlash extends ActionDefinition<executeSlash.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'executeSlash';
    description: 'Executes the arbiter-approved slash, distributing funds between treasury and whistleblower.';
    displayName: 'Execute Slash';
    modifiedEntities: {
      SlashDistribution: {
        created: true;
        modified: false;
      };
    };
    parameters: executeSlash.ParamsDefinition;
    rid: 'ri.action.execute-slash';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'execute-slash';

    signatures: executeSlash.Signatures;
  };
  apiName: 'executeSlash';
  type: 'action';
  unsanitizedApiName: 'execute-slash';
  osdkMetadata: typeof $osdkMetadata;
}

export const executeSlash: executeSlash = {
  apiName: 'executeSlash',
  type: 'action',
  unsanitizedApiName: 'execute-slash',
  osdkMetadata: $osdkMetadata,
};
