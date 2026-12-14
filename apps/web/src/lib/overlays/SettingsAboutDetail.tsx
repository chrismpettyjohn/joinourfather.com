import type { FeatureFlagName } from '@ourfather/types';

import { Cell, Toggle, ListSection } from '@ex-operato/design-kit';

import { DetailPage, EmojiTile } from '../components/ui';
import { useApp, showDetail, useIsGlobalAdmin, setFeatureFlagOverride } from '../state';

const FLAGS: { key: FeatureFlagName; label: string; icon: string }[] = [
  { key: 'enable-explore', label: 'Enable Explore Tab', icon: '🔍' },
  { key: 'enable-pray', label: 'Enable Pray Tab', icon: '🙏' },
  { key: 'enable-give', label: 'Enable Give Tab', icon: '🎁' },
  { key: 'enable-premium-themes', label: 'Premium Themes', icon: '✨' },
  { key: 'enable-posts', label: 'Enable Posts & Feed', icon: '📝' },
];

const tile = (emoji: string) => <EmojiTile emoji={emoji} soft color="var(--dk-gray)" />;

export default function SettingsAboutDetail() {
  const featureFlags = useApp((s) => s.featureFlags);
  const isGlobalAdmin = useIsGlobalAdmin();
  return (
    <DetailPage id="settings-about" title="About" backLabel="Settings">
      <ListSection title="Our Father">
        <Cell lead={tile('⛪')} title="Version" value="1.0" />
        <Cell lead={tile('📄')} title="Terms of Service" chevron onClick={() => undefined} />
        <Cell lead={tile('🔒')} title="Privacy Policy" chevron onClick={() => undefined} />
      </ListSection>

      {isGlobalAdmin && (
        <ListSection title="Global Admin">
          <Cell
            lead={tile('🙏')}
            title="Manage Prayers"
            chevron
            onClick={() => showDetail('prayer-admin')}
          />
        </ListSection>
      )}

      <ListSection
        title="Developer & Feature Flags"
        foot="Overrides are stored in this browser and take precedence over server defaults."
      >
        {FLAGS.map((flag) => (
          <Cell
            key={flag.key}
            lead={tile(flag.icon)}
            title={flag.label}
            trailing={
              <Toggle
                checked={featureFlags[flag.key]}
                label={flag.label}
                onChange={(next) => setFeatureFlagOverride(flag.key, next)}
              />
            }
          />
        ))}
        <Cell action onClick={() => FLAGS.forEach((f) => setFeatureFlagOverride(f.key, null))}>
          ↺ Reset to Defaults
        </Cell>
      </ListSection>

      <p className="of-footnote">Our Father v1.0 · Made with ❤️</p>
    </DetailPage>
  );
}
