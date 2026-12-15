import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { EquivocationEvidence } from './EquivocationEvidence.js';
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

export namespace SlashDistribution {
  export type PropertyKeys =
    | 'createdAt'
    | 'distributionId'
    | 'egressPermitted'
    | 'evidenceId'
    | 'executionMode'
    | 'governanceStatus'
    | 'totalSlashed'
    | 'treasuryAmount'
    | 'updatedAt'
    | 'validationDigest'
    | 'whistleblowerAmount'
    | 'whistleblowerDid'
    | 'witnessDid';

  export interface Links {
    readonly targetBond: WitnessBond.ObjectSet;
    readonly triggeringEvidence: $SingleLinkAccessor<EquivocationEvidence>;
  }

  export interface Props {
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
    readonly distributionId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EvidenceId'
     */
    readonly evidenceId: $PropType['string'] | undefined;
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
     *   display name: 'TotalSlashed'
     */
    readonly totalSlashed: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TreasuryAmount'
     */
    readonly treasuryAmount: $PropType['integer'] | undefined;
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
     *   display name: 'WhistleblowerAmount'
     */
    readonly whistleblowerAmount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WhistleblowerDid'
     */
    readonly whistleblowerDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WitnessDid'
     */
    readonly witnessDid: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SlashDistribution, SlashDistribution.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SlashDistribution.Props = keyof SlashDistribution.Props,
  > = $Osdk.Instance<SlashDistribution, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SlashDistribution.Props = keyof SlashDistribution.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SlashDistribution extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SlashDistribution';
  primaryKeyApiName: 'distributionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SlashDistribution.ObjectSet;
    props: SlashDistribution.Props;
    linksType: SlashDistribution.Links;
    strictProps: SlashDistribution.StrictProps;
    requiredProps: 'distributionId';
    apiName: 'SlashDistribution';
    description: 'A record of how slashed funds are split between burn-equivalent treasury and whistleblower reward.';
    displayName: 'Slash Distribution';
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
      targetBond: $ObjectMetadata.Link<WitnessBond, true>;
      triggeringEvidence: $ObjectMetadata.Link<EquivocationEvidence, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'distributionId';
    primaryKeyType: 'string';
    properties: {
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
      distributionId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvidenceId'
       */
      evidenceId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'TotalSlashed'
       */
      totalSlashed: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TreasuryAmount'
       */
      treasuryAmount: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'WhistleblowerAmount'
       */
      whistleblowerAmount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WhistleblowerDid'
       */
      whistleblowerDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WitnessDid'
       */
      witnessDid: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.SlashDistribution';
    status: 'ACTIVE';
    titleProperty: 'distributionId';
    type: 'object';
    visibility: undefined;
  };
}

export const SlashDistribution = {
  type: 'object',
  apiName: 'SlashDistribution',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'distributionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SlashDistribution',
  },
} satisfies SlashDistribution & { internalDoNotUseMetadata: { rid: string } } as SlashDistribution;
