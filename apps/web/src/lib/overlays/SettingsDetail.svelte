<script lang="ts">
  import { featureFlags, setFeatureFlagOverride, isGlobalAdmin, showDetail } from '../stores';
  import type { FeatureFlagName } from '@ourfather/types';
  import SettingsSubPage from '../components/SettingsSubPage.svelte';
  import SettingsToggle from '../components/SettingsToggle.svelte';

  const flagsList: { key: FeatureFlagName; label: string; icon: string }[] = [
    { key: 'enable-explore', label: 'Enable Explore Tab', icon: '🔍' },
    { key: 'enable-pray', label: 'Enable Pray Tab', icon: '🙏' },
    { key: 'enable-give', label: 'Enable Give Tab', icon: '🎁' },
    { key: 'enable-premium-themes', label: 'Premium Themes', icon: '✨' },
    { key: 'enable-posts', label: 'Enable Posts & Feed', icon: '📝' },
  ];
</script>

<SettingsSubPage id="settings-about" title="About">
  <div class="settings-group">
    <div class="settings-group-label">Our Father</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">⛪</span>
        <div class="settings-row-label">Version</div>
        <span class="settings-row-value">1.0</span>
      </div>
      <button type="button" class="settings-row pressable">
        <span class="settings-row-icon">📄</span>
        <div class="settings-row-label">Terms of Service</div>
        <span class="settings-row-arrow">›</span>
      </button>
      <button type="button" class="settings-row pressable">
        <span class="settings-row-icon">🔒</span>
        <div class="settings-row-label">Privacy Policy</div>
        <span class="settings-row-arrow">›</span>
      </button>
    </div>
  </div>

  {#if $isGlobalAdmin}
    <div class="settings-group">
      <div class="settings-group-label">Global Admin</div>
      <div class="card">
        <button type="button" class="settings-row pressable" onclick={() => showDetail('prayer-admin')}>
          <span class="settings-row-icon">🙏</span>
          <div class="settings-row-label">Manage Prayers</div>
          <span class="settings-row-arrow">›</span>
        </button>
      </div>
    </div>
  {/if}

  <div class="settings-group">
    <div class="settings-group-label">Developer &amp; Feature Flags</div>
    <div class="card">
      {#each flagsList as flag (flag.key)}
        <div class="settings-row">
          <span class="settings-row-icon">{flag.icon}</span>
          <div class="settings-row-label">{flag.label}</div>
          <SettingsToggle
            checked={$featureFlags[flag.key]}
            label={flag.label}
            onToggle={(next) => setFeatureFlagOverride(flag.key, next)}
          />
        </div>
      {/each}
      <button
        type="button"
        class="settings-row pressable"
        onclick={() => flagsList.forEach((f) => setFeatureFlagOverride(f.key, null))}
      >
        <span class="settings-row-icon">↺</span>
        <div class="settings-row-label" style="color: var(--accent-gold); font-weight: 600;">Reset to Defaults</div>
      </button>
    </div>
    <div class="settings-group-footer">
      Overrides are stored in this browser and take precedence over server defaults.
    </div>
  </div>

  <div style="text-align: center; padding: 24px 16px 32px; font-size: 13px; color: var(--text-secondary);">
    Our Father v1.0 · Made with ❤️
  </div>
</SettingsSubPage>
