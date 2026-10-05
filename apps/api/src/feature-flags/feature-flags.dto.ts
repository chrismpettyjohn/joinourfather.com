import type { FeatureFlagsWire, FeatureFlagName } from '@ourfather/types';

export class FeatureFlagsWireDTO implements FeatureFlagsWire {
  flags!: Record<FeatureFlagName, boolean>;
}
