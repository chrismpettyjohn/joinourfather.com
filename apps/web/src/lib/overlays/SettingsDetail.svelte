<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, featureFlags, setFeatureFlagOverride } from '../stores';
  import type { FeatureFlagName } from '@parishhaven/types';

  const flagsList: { key: FeatureFlagName; label: string; icon: string }[] = [
    { key: 'enable-explore', label: 'Enable Explore Tab', icon: '🔍' },
    { key: 'enable-pray', label: 'Enable Pray Tab', icon: '🙏' },
    { key: 'enable-give', label: 'Enable Give Tab', icon: '🎁' },
    { key: 'enable-premium-themes', label: 'Premium Themes', icon: '✨' },
    { key: 'enable-posts', label: 'Enable Posts & Feed', icon: '📝' },
  ];
</script>

{#if $activeDetail === 'settings'}
<div class="detail-overlay" id="detail-settings">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('settings')}>←</button>
  <div class="detail-title">Settings</div>
</div>
<div class="detail-body">
  <div style="padding: 16px 0 0;">
    <div class="section-title">Account</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">👤</span>
        <div class="settings-row-label">Name</div>
        <span class="settings-row-value">Sarah Martinez</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">📧</span>
        <div class="settings-row-label">Email</div>
        <span class="settings-row-value">sarah@example.com</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">📱</span>
        <div class="settings-row-label">Phone</div>
        <span class="settings-row-value">(555) 123-4567</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🔐</span>
        <div class="settings-row-label">Password</div>
        <span class="settings-row-value">••••••••</span>
      </div>
    </div>
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">Notifications</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">🔔</span>
        <div class="settings-row-label">Push Notifications</div>
        <div style="width: 36px; height: 20px; border-radius: 10px; background: var(--success); position: relative; flex-shrink: 0; cursor: pointer;" onclick={(e) => { const d = e.currentTarget.querySelector('div'); const isOn = d.style.left === '20px'; d.style.left = isOn ? '4px' : '20px'; e.currentTarget.style.background = isOn ? '#D1D5DB' : 'var(--success)'; }}>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 4px; left: 20px;"></div>
        </div>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">📧</span>
        <div class="settings-row-label">Email Notifications</div>
        <div style="width: 36px; height: 20px; border-radius: 10px; background: #D1D5DB; position: relative; flex-shrink: 0; cursor: pointer;" onclick={(e) => { const d = e.currentTarget.querySelector('div'); const isOn = d.style.left === '20px'; d.style.left = isOn ? '4px' : '20px'; e.currentTarget.style.background = isOn ? '#D1D5DB' : 'var(--success)'; }}>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 4px; left: 4px;"></div>
        </div>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🕐</span>
        <div class="settings-row-label">Reminder Time</div>
        <span class="settings-row-value">7:00 AM</span>
        <span class="settings-row-arrow">›</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">⛪</span>
        <div class="settings-row-label">Mass Reminders</div>
        <div style="width: 36px; height: 20px; border-radius: 10px; background: var(--success); position: relative; flex-shrink: 0; cursor: pointer;" onclick={(e) => { const d = e.currentTarget.querySelector('div'); const isOn = d.style.left === '20px'; d.style.left = isOn ? '4px' : '20px'; e.currentTarget.style.background = isOn ? '#D1D5DB' : 'var(--success)'; }}>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 4px; left: 20px;"></div>
        </div>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🛐</span>
        <div class="settings-row-label">Adoration Reminders</div>
        <div style="width: 36px; height: 20px; border-radius: 10px; background: var(--success); position: relative; flex-shrink: 0; cursor: pointer;" onclick={(e) => { const d = e.currentTarget.querySelector('div'); const isOn = d.style.left === '20px'; d.style.left = isOn ? '4px' : '20px'; e.currentTarget.style.background = isOn ? '#D1D5DB' : 'var(--success)'; }}>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 4px; left: 20px;"></div>
        </div>
      </div>
    </div>
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">Appearance</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">🌓</span>
        <div class="settings-row-label">Theme</div>
        <span class="settings-row-value">Light</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">📏</span>
        <div class="settings-row-label">Text Size</div>
        <span class="settings-row-value">Medium</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🌍</span>
        <div class="settings-row-label">Language</div>
        <span class="settings-row-value">English</span>
      </div>
    </div>
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">Privacy</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">📍</span>
        <div class="settings-row-label">Location Services</div>
        <span class="settings-row-value">While Using</span>
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🔍</span>
        <div class="settings-row-label">Search History</div>
        <span class="settings-row-value" style="color: var(--accent-gold); cursor: pointer;" onclick={(e) => { e.currentTarget.textContent='Cleared ✓'; e.currentTarget.style.color='var(--success)'; }}>Clear</span>
      </div>
    </div>
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">Developer & Feature Flags</div>
    <div class="card">
      {#each flagsList as flag}
        <div class="settings-row">
          <span class="settings-row-icon">{flag.icon}</span>
          <div class="settings-row-label">{flag.label}</div>
          <div 
            style="width: 36px; height: 20px; border-radius: 10px; background: {$featureFlags[flag.key] ? 'var(--success)' : '#D1D5DB'}; position: relative; flex-shrink: 0; cursor: pointer; transition: background-color 0.2s;"
            onclick={() => setFeatureFlagOverride(flag.key, !$featureFlags[flag.key])}
          >
            <div style="width: 12px; height: 12px; border-radius: 50%; background: white; position: absolute; top: 4px; left: {$featureFlags[flag.key] ? '20px' : '4px'}; transition: left 0.2s;"></div>
          </div>
        </div>
      {/each}
      <div style="padding: 12px 16px; text-align: right;">
        <button 
          style="background: none; border: none; color: var(--accent-gold); font-size: 13px; font-weight: 600; cursor: pointer;"
          onclick={() => {
            flagsList.forEach(f => setFeatureFlagOverride(f.key, null));
          }}
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">About</div>
    <div style="text-align: center; padding: 14px 16px; font-size: 13px; color: var(--text-secondary);">
      Parish Haven v1.0 · Made with ❤️
    </div>
  </div>

  <div style="padding: 0 16px 24px;">
    <button class="btn btn-outline btn-block" style="color: var(--error); border-color: var(--error); height: 48px; border-radius: var(--radius-sm);" onclick={() => { if(confirm('Sign out of Parish Haven?')) { hideDetail('settings'); navigate('home'); } }}>Sign Out</button>
  </div>
</div>
</div>
{/if}
