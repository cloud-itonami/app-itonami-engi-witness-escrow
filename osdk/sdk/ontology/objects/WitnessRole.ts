import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WitnessBond } from './WitnessBond.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace WitnessRole {
  export type PropertyKeys =
    | 'bondId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'grantedAt'
    | 'hasOrdering'
    | 'hasRecompute'
    | 'revokedAt'
    | 'roleAssignmentId'
    | 'roleMask'
    | 'updatedAt'
    | 'validationDigest'
    | 'witnessDid';

  export interface Links {
    readonly bondRecord: $SingleLinkAccessor<WitnessBond>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BondId'
     */
    readonly bondId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GrantedAt'
     */
    readonly grantedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HasOrdering'
     */
    readonly hasOrdering: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HasRecompute'
     */
    readonly hasRecompute: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevokedAt'
     */
    readonly revokedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RoleAssignmentId'
     */
    readonly roleAssignmentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RoleMask'
     */
    readonly roleMask: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WitnessDid'
     */
    readonly witnessDid: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<WitnessRole, WitnessRole.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WitnessRole.Props = keyof WitnessRole.Props,
  > = $Osdk.Instance<WitnessRole, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WitnessRole.Props = keyof WitnessRole.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface WitnessRole extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'WitnessRole';
  primaryKeyApiName: 'roleAssignmentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: WitnessRole.ObjectSet;
    props: WitnessRole.Props;
    linksType: WitnessRole.Links;
    strictProps: WitnessRole.StrictProps;
    requiredProps: 'roleAssignmentId';
    apiName: 'WitnessRole';
    description: 'A bitmask-based role assignment record for a witness, governing ordering and recompute permissions.';
    displayName: 'Witness Role Assignment';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      DomainGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      DomainGovernedArtifact: {};
    };
    links: {
      bondRecord: $ObjectMetadata.Link<WitnessBond, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'roleAssignmentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BondId'
       */
      bondId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GrantedAt'
       */
      grantedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HasOrdering'
       */
      hasOrdering: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HasRecompute'
       */
      hasRecompute: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevokedAt'
       */
      revokedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RoleAssignmentId'
       */
      roleAssignmentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RoleMask'
       */
      roleMask: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WitnessDid'
       */
      witnessDid: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.WitnessRole';
    status: 'ACTIVE';
    titleProperty: 'roleAssignmentId';
    type: 'object';
    visibility: undefined;
  };
}

export const WitnessRole = {
  type: 'object',
  apiName: 'WitnessRole',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'roleAssignmentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.WitnessRole',
  },
} satisfies WitnessRole & { internalDoNotUseMetadata: { rid: string } } as WitnessRole;
