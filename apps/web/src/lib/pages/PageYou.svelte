<script lang="ts">
  import { showDetail, currentUser, logoutUser, checkIns, theme, type ThemeName } from '../stores';

  const themeLabels: Record<ThemeName, string> = {
    light: 'Light',
    dark: 'Dark',
    royal: 'Royal',
  };
</script>

<div class="app-page active">
<!-- Profile hero -->
<div class="page-hero" style="text-align: center;">
  <div style="position: relative; z-index: 1;">
    <div style="width: 56px; height: 56px; background: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; border: 2px solid rgba(255,255,255,0.3); font-weight: 600; color: white;">
      {$currentUser?.name ? $currentUser.name.charAt(0).toUpperCase() : '👤'}
    </div>
    <div style="font-weight: 700; font-size: 20px; color: white;">{$currentUser?.name || 'Sarah Martinez'}</div>
    <div style="font-size: 13px; color: rgba(255,255,255,0.7); margin-top: 2px;">{$currentUser?.email || 'Guest user'}</div>
  </div>
</div>

<!-- Pilgrimage Passport -->
<div style="padding: 16px 0 0;">
  <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 16px; margin-bottom: 10px;">
    <div class="section-title" style="margin: 0; padding: 0;">Pilgrimage Passport</div>
    <span style="font-size: 12px; background: var(--accent-gold); color: var(--primary); padding: 2px 8px; border-radius: 12px; font-weight: 700;">{$checkIns.length} VISITS</span>
  </div>

  {#if $checkIns.length === 0}
    <div class="card card-padded" style="text-align: center; color: var(--text-light); font-size: 13px; margin: 0 16px 12px; padding: 24px 10px;">
      <span style="font-size: 28px; display: block; margin-bottom: 8px;">🗺️</span>
      Your passport is empty. Start check-ins at nearby parishes!
    </div>
  {:else}
    <!-- Stamps Horizontal Scroll -->
    <div style="display: flex; gap: 10px; overflow-x: auto; padding: 0 16px 14px; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
      {#each $checkIns as checkIn}
        <button type="button" class="card pressable-tight" style="flex: 0 0 110px; width: 110px; padding: 12px 8px; text-align: center; background: linear-gradient(135deg, {checkIn.parishGradient || 'var(--primary), var(--accent-gold)'}); border: 1px solid rgba(255,255,255,0.2); box-shadow: var(--shadow); position: relative; border-radius: var(--radius-sm); overflow: hidden; cursor: pointer;" onclick={() => { showDetail('parish'); }}>
          <!-- Vignette / Stamp border effect -->
          <div style="position: absolute; inset: 3px; border: 1px dashed rgba(255,255,255,0.4); border-radius: 8px; pointer-events: none;"></div>
          
          <div style="font-size: 22px; margin-bottom: 4px; text-shadow: 0 2px 4px rgba(0,0,0,0.15);">{checkIn.parishAvatar || '⛪'}</div>
          
          <div style="font-size: 11px; font-weight: 700; color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-bottom: 2px;">
            {checkIn.parishName || 'Parish'}
          </div>
          
          <div style="font-size: 9px; color: rgba(255,255,255,0.85); text-shadow: 0 1px 1px rgba(0,0,0,0.2); font-weight: 600;">
            {new Date(checkIn.visitedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </div>
        </button>
      {/each}
    </div>

    <!-- Private Prayer Journal Entries -->
    {#if $checkIns.filter(c => c.notes).length > 0}
      <div style="padding: 0 16px 12px;">
        <div style="font-weight: 700; font-size: 14px; color: var(--text); margin-bottom: 8px;">My Prayer Journal</div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          {#each $checkIns.filter(c => c.notes) as checkIn}
            <div class="card card-padded" style="border-left: 3.5px solid var(--accent-gold); margin-bottom: 4px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-size: 12px; font-weight: 700; color: var(--primary);">{checkIn.parishName}</span>
                <span style="font-size: 11px; color: var(--text-light);">{new Date(checkIn.visitedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.45; font-style: italic; white-space: pre-wrap; margin: 0;">
                "{checkIn.notes}"
              </p>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  {/if}
</div>

<!-- My Parishes -->
<div style="padding: 4px 0 0;">
  <div class="section-title">My Parishes</div>
  <button type="button" class="card card-padded pressable" style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; flex-shrink: 0;">⛪</div>
    <div style="flex: 1; min-width: 0;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <div style="font-size: 15px; font-weight: 600;">St. Mary's</div>
        <span style="font-size: 11px; background: var(--accent-gold); color: var(--primary); padding: 1px 6px; border-radius: 8px; font-weight: 700;">HOME</span>
      </div>
      <div style="font-size: 13px; color: var(--text-secondary);">0.3 mi · Following</div>
    </div>
    <div style="font-size: 14px; color: var(--success); flex-shrink: 0;">✓</div>
  </button>

  <!-- Premium upsell -->
  <button type="button" class="pressable" style="background: linear-gradient(135deg, rgba(212,160,84,0.06), rgba(123,104,238,0.08)); border: 1.5px solid rgba(212,160,84,0.3); border-radius: var(--radius-sm); padding: 14px; margin: 0 16px 12px; display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick={() => showDetail('premium')}>
    <div style="font-size: 24px; flex-shrink: 0;">✦</div>
    <div style="flex: 1; min-width: 0;">
      <div style="font-size: 14px; font-weight: 700; color: var(--primary);">Follow more parishes</div>
      <div style="font-size: 13px; color: var(--text-secondary);">Upgrade to Premium for unlimited follows</div>
    </div>
    <span class="btn btn-gold btn-sm">Upgrade</span>
  </button>
</div>

<!-- Settings -->
<div style="padding: 0;">
  <div class="section-title">Settings</div>
  <div class="card" style="overflow: hidden;">
    <button type="button" class="settings-row pressable" onclick={() => showDetail('settings-notifications')}>
      <span class="settings-row-icon">🔔</span>
      <div class="settings-row-label">Notifications</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('settings-theme')}>
      <span class="settings-row-icon">🎨</span>
      <div class="settings-row-label">Theme</div>
      <span class="settings-row-value">{themeLabels[$theme]}</span>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('settings-language')}>
      <span class="settings-row-icon">🌍</span>
      <div class="settings-row-label">Language</div>
      <span class="settings-row-value">English</span>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('bookmarks')}>
      <span class="settings-row-icon">🔖</span>
      <div class="settings-row-label">Bookmarks</div>
      <span class="settings-row-value">7 saved</span>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('payment')}>
      <span class="settings-row-icon">💳</span>
      <div class="settings-row-label">Payment Methods</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('onboarding')}>
      <span class="settings-row-icon">🏠</span>
      <div class="settings-row-label">Change Home Parish</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('claim')}>
      <span class="settings-row-icon">🏛️</span>
      <div class="settings-row-label">Claim a Parish</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('premium')}>
      <span class="settings-row-icon">📥</span>
      <div class="settings-row-label">Offline Content</div>
      <span class="settings-row-value" style="color: var(--accent-gold); font-weight: 600;">Premium</span>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('premium')}>
      <span class="settings-row-icon">✦</span>
      <div class="settings-row-label" style="font-weight: 700; color: var(--primary);">Upgrade to Premium</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={() => showDetail('settings-about')}>
      <span class="settings-row-icon">ℹ️</span>
      <div class="settings-row-label">About</div>
      <span class="settings-row-arrow">›</span>
    </button>
    <button type="button" class="settings-row pressable" onclick={logoutUser}>
      <span class="settings-row-icon">🚪</span>
      <div class="settings-row-label" style="font-weight: 600; color: var(--error);">Sign Out</div>
      <span class="settings-row-arrow" style="color: var(--error);">›</span>
    </button>
  </div>
</div>

<!-- App version footer -->
<div style="text-align: center; padding: 20px 0 8px; font-size: 12px; color: var(--text-light);">Our Father v1.0</div>
</div>
