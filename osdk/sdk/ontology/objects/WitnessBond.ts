import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { WitnessRole } from './WitnessRole.js';
import type { LivenessDrop } from './LivenessDrop.js';
import type { SlashDistribution } from './SlashDistribution.js';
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

export namespace WitnessBond {
  export type PropertyKeys =
    | 'bondAmount'
    | 'bondId'
    | 'bondTimestamp'
    | 'createdAt'
    | 'distributionId'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'isActive'
    | 'unbondAvailable'
    | 'unbondRequestedAt'
    | 'updatedAt'
    | 'validationDigest'
    | 'witnessDid';

  export interface Links {
    readonly livenessDrops: LivenessDrop.ObjectSet;
    readonly roleAssignments: WitnessRole.ObjectSet;
    readonly slashDistributions: $SingleLinkAccessor<SlashDistribution>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BondAmount'
     */
    readonly bondAmount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BondId'
     */
    readonly bondId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BondTimestamp'
     */
    readonly bondTimestamp: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DistributionId'
     */
    readonly distributionId: $PropType['string'] | undefined;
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
     *   display name: 'IsActive'
     */
    readonly isActive: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UnbondAvailable'
     */
    readonly unbondAvailable: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UnbondRequestedAt'
     */
    readonly unbondRequestedAt: $PropType['timestamp'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<WitnessBond, WitnessBond.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WitnessBond.Props = keyof WitnessBond.Props,
  > = $Osdk.Instance<WitnessBond, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof WitnessBond.Props = keyof WitnessBond.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface WitnessBond extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'WitnessBond';
  primaryKeyApiName: 'bondId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: WitnessBond.ObjectSet;
    props: WitnessBond.Props;
    linksType: WitnessBond.Links;
    strictProps: WitnessBond.StrictProps;
    requiredProps: 'bondId';
    apiName: 'WitnessBond';
    description: "An on-chain bond record representing a witness's staked collateral in the escrow contract.";
    displayName: 'Witness Bond';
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
      livenessDrops: $ObjectMetadata.Link<LivenessDrop, true>;
      roleAssignments: $ObjectMetadata.Link<WitnessRole, true>;
      slashDistributions: $ObjectMetadata.Link<SlashDistribution, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'bondId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BondAmount'
       */
      bondAmount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BondId'
       */
      bondId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BondTimestamp'
       */
      bondTimestamp: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DistributionId'
       */
      distributionId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'IsActive'
       */
      isActive: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UnbondAvailable'
       */
      unbondAvailable: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UnbondRequestedAt'
       */
      unbondRequestedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
    rid: 'ri.WitnessBond';
    status: 'ACTIVE';
    titleProperty: 'bondId';
    type: 'object';
    visibility: undefined;
  };
}

export const WitnessBond = {
  type: 'object',
  apiName: 'WitnessBond',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'bondId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.WitnessBond',
  },
} satisfies WitnessBond & { internalDoNotUseMetadata: { rid: string } } as WitnessBond;
