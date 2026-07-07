<script lang="ts">
  import { showDetail, theme, currentUser, logoutUser } from '../stores';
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

<!-- My Parishes -->
<div style="padding: 16px 0 0;">
  <div class="section-title">My Parishes</div>
  <div class="card card-padded" style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; flex-shrink: 0;">⛪</div>
    <div style="flex: 1; min-width: 0;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <div style="font-size: 15px; font-weight: 600;">St. Mary's</div>
        <span style="font-size: 11px; background: var(--accent-gold); color: var(--primary); padding: 1px 6px; border-radius: 8px; font-weight: 700;">HOME</span>
      </div>
      <div style="font-size: 13px; color: var(--text-secondary);">0.3 mi · Following</div>
    </div>
    <div style="font-size: 14px; color: var(--success); flex-shrink: 0;">✓</div>
  </div>

  <!-- Premium upsell -->
  <div style="background: linear-gradient(135deg, rgba(212,160,84,0.06), rgba(123,104,238,0.08)); border: 1.5px solid rgba(212,160,84,0.3); border-radius: var(--radius-sm); padding: 14px; margin: 0 16px 12px; display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick={() => showDetail('premium')}>
    <div style="font-size: 24px; flex-shrink: 0;">✦</div>
    <div style="flex: 1; min-width: 0;">
      <div style="font-size: 14px; font-weight: 700; color: var(--primary);">Follow more parishes</div>
      <div style="font-size: 13px; color: var(--text-secondary);">Upgrade to Premium for unlimited follows</div>
    </div>
    <button class="btn btn-gold btn-sm" onclick={(e) => { e.stopPropagation(); showDetail('premium'); }}>Upgrade</button>
  </div>
</div>

<!-- Settings -->
<div style="padding: 0;">
  <div class="section-title">Settings</div>
  <div class="card" style="overflow: hidden;">
    <div class="settings-row" onclick={() => showDetail('notifications')}>
      <span class="settings-row-icon">🔔</span>
      <div class="settings-row-label">Notifications</div>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('settings')}>
      <span class="settings-row-icon">🌍</span>
      <div class="settings-row-label">Language</div>
      <span class="settings-row-value">English</span>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('bookmarks')}>
      <span class="settings-row-icon">🔖</span>
      <div class="settings-row-label">Bookmarks</div>
      <span class="settings-row-value">7 saved</span>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('payment')}>
      <span class="settings-row-icon">💳</span>
      <div class="settings-row-label">Payment Methods</div>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('onboarding')}>
      <span class="settings-row-icon">🏠</span>
      <div class="settings-row-label">Change Home Parish</div>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('claim')}>
      <span class="settings-row-icon">🏛️</span>
      <div class="settings-row-label">Claim a Parish</div>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('premium')}>
      <span class="settings-row-icon">📥</span>
      <div class="settings-row-label">Offline Content</div>
      <span class="settings-row-value" style="color: var(--accent-gold); font-weight: 600;">Premium</span>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={() => showDetail('premium')}>
      <span class="settings-row-icon">✦</span>
      <div class="settings-row-label" style="font-weight: 700; color: var(--primary);">Upgrade to Premium</div>
      <span class="settings-row-arrow">›</span>
    </div>
    <div class="settings-row" onclick={logoutUser}>
      <span class="settings-row-icon">🚪</span>
      <div class="settings-row-label" style="font-weight: 600; color: var(--error);">Sign Out</div>
      <span class="settings-row-arrow" style="color: var(--error);">›</span>
    </div>
  </div>
</div>

<!-- App version footer -->
<div style="text-align: center; padding: 20px 0 8px; font-size: 12px; color: var(--text-light);">Parish Haven v1.0</div>
</div>
