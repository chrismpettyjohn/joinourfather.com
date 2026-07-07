import { FeatureFlagsWire, FeatureFlagName } from '@parishhaven/types';

export class FeatureFlagsWireDTO implements FeatureFlagsWire {
  flags!: Record<FeatureFlagName, boolean>;
}
