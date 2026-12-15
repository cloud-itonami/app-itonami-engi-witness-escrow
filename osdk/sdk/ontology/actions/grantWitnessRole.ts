import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace grantWitnessRole {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    grantedAt: {
      displayName: 'GrantedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    hasOrdering: {
      displayName: 'HasOrdering';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    hasRecompute: {
      displayName: 'HasRecompute';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    revokedAt: {
      displayName: 'RevokedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    roleAssignmentId: {
      displayName: 'RoleAssignmentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    roleMask: {
      displayName: 'RoleMask';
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
   * Assigns a role bitmask (ORDERING/RECOMPUTE) to a witness based on governance vote.
   */
  export interface Params {
    readonly bondId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly grantedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly hasOrdering?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly hasRecompute?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly revokedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly roleAssignmentId: ActionParam.PrimitiveType<'string'>;

    readonly roleMask: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly witnessDid: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Assigns a role bitmask (ORDERING/RECOMPUTE) to a witness based on governance vote.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: grantWitnessRole.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<grantWitnessRole.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Assigns a role bitmask (ORDERING/RECOMPUTE) to a witness based on governance vote.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [bondId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} grantedAt
 * @param {ActionParam.PrimitiveType<"boolean">} [hasOrdering]
 * @param {ActionParam.PrimitiveType<"boolean">} [hasRecompute]
 * @param {ActionParam.PrimitiveType<"timestamp">} [revokedAt]
 * @param {ActionParam.PrimitiveType<"string">} roleAssignmentId
 * @param {ActionParam.PrimitiveType<"integer">} roleMask
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} witnessDid
 */
export interface grantWitnessRole extends ActionDefinition<grantWitnessRole.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'grantWitnessRole';
    description: 'Assigns a role bitmask (ORDERING/RECOMPUTE) to a witness based on governance vote.';
    displayName: 'Grant Witness Role';
    modifiedEntities: {
      WitnessRole: {
        created: true;
        modified: false;
      };
    };
    parameters: grantWitnessRole.ParamsDefinition;
    rid: 'ri.action.grant-witness-role';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'grant-witness-role';

    signatures: grantWitnessRole.Signatures;
  };
  apiName: 'grantWitnessRole';
  type: 'action';
  unsanitizedApiName: 'grant-witness-role';
  osdkMetadata: typeof $osdkMetadata;
}

export const grantWitnessRole: grantWitnessRole = {
  apiName: 'grantWitnessRole',
  type: 'action',
  unsanitizedApiName: 'grant-witness-role',
  osdkMetadata: $osdkMetadata,
};
