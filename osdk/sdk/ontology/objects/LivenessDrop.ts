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

export namespace LivenessDrop {
  export type PropertyKeys =
    | 'bondForfeited'
    | 'bondId'
    | 'createdAt'
    | 'droppedAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'forfeitedAmount'
    | 'governanceStatus'
    | 'livenessDropId'
    | 'missedEpochs'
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
     *   display name: 'BondForfeited'
     */
    readonly bondForfeited: $PropType['boolean'] | undefined;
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
     *   display name: 'DroppedAt'
     */
    readonly droppedAt: $PropType['timestamp'] | undefined;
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
     *   display name: 'ForfeitedAmount'
     */
    readonly forfeitedAmount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LivenessDropId'
     */
    readonly livenessDropId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'MissedEpochs'
     */
    readonly missedEpochs: $PropType['integer'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<LivenessDrop, LivenessDrop.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LivenessDrop.Props = keyof LivenessDrop.Props,
  > = $Osdk.Instance<LivenessDrop, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof LivenessDrop.Props = keyof LivenessDrop.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface LivenessDrop extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'LivenessDrop';
  primaryKeyApiName: 'livenessDropId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: LivenessDrop.ObjectSet;
    props: LivenessDrop.Props;
    linksType: LivenessDrop.Links;
    strictProps: LivenessDrop.StrictProps;
    requiredProps: 'livenessDropId';
    apiName: 'LivenessDrop';
    description: 'A record of a witness being dropped from the active set due to liveness failure.';
    displayName: 'Liveness Drop';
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
    primaryKeyApiName: 'livenessDropId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BondForfeited'
       */
      bondForfeited: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'DroppedAt'
       */
      droppedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'ForfeitedAmount'
       */
      forfeitedAmount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LivenessDropId'
       */
      livenessDropId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MissedEpochs'
       */
      missedEpochs: $PropertyDef<'integer', 'nullable', 'single'>;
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
    rid: 'ri.LivenessDrop';
    status: 'ACTIVE';
    titleProperty: 'livenessDropId';
    type: 'object';
    visibility: undefined;
  };
}

export const LivenessDrop = {
  type: 'object',
  apiName: 'LivenessDrop',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'livenessDropId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.LivenessDrop',
  },
} satisfies LivenessDrop & { internalDoNotUseMetadata: { rid: string } } as LivenessDrop;
