<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate } from '../stores';

  // `this` inside an arrow function is not the button, so the old handler threw a
  // TypeError before it ever got to hiding the dots.
  let allRead = $state(false);
</script>

{#if $activeDetail === 'notifications'}
<div class="detail-overlay" id="detail-notifications">
<!-- Detail page: Notifications -->
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('notifications')}>←</button>
  <div class="detail-title">Notifications</div>
  <button
    style="font-size: 13px; cursor: pointer; font-weight: 600; background: none; border: none; font-family: Inter, sans-serif; color: {allRead ? 'var(--success)' : 'var(--accent-gold)'};"
    disabled={allRead}
    onclick={() => (allRead = true)}
  >{allRead ? 'All read ✓' : 'Mark all read'}</button>
</div>
<div class="detail-body">
  <!-- Today -->
  <div style="padding: 16px 0 4px;">
    <div class="section-title">Today</div>
  </div>
  <div class="card">
    <button type="button" class="notification-item pressable" style="display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.15s;" onmouseenter={(e) => (e.target as HTMLElement).style.background='var(--surface-active)'} onmouseleave={(e) => (e.target as HTMLElement).style.background='transparent'} onclick={() => { hideDetail('notifications'); showDetail('parish'); }}>
      <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
        <div class="notification-dot" style:display={allRead ? "none" : undefined} style="width: 8px; height: 8px; border-radius: 50%; background: var(--accent-gold); flex-shrink: 0; margin-top: 6px;"></div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text);">⛪ St. Mary's</div>
          <div style="font-size: 14px; color: var(--text); margin-top: 2px;">Mass times updated for this Sunday</div>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap; margin-top: 4px;">2h ago</div>
    </button>
    <button type="button" class="notification-item pressable" style="display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.15s;" onmouseenter={(e) => (e.target as HTMLElement).style.background='var(--surface-active)'} onmouseleave={(e) => (e.target as HTMLElement).style.background='transparent'} onclick={() => { hideDetail('notifications'); showDetail('parish'); }}>
      <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
        <div class="notification-dot" style:display={allRead ? "none" : undefined} style="width: 8px; height: 8px; border-radius: 50%; background: var(--accent-gold); flex-shrink: 0; margin-top: 6px;"></div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text);">✝️ Daily Reminder</div>
          <div style="font-size: 14px; color: var(--text); margin-top: 2px;">Confession starts in 1 hour at St. Mary's</div>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap; margin-top: 4px;">30 min ago</div>
    </button>
    <button type="button" class="notification-item pressable" style="display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; cursor: pointer; transition: background 0.15s;" onmouseenter={(e) => (e.target as HTMLElement).style.background='var(--surface-active)'} onmouseleave={(e) => (e.target as HTMLElement).style.background='transparent'} onclick={() => { hideDetail('notifications'); navigate('give'); }}>
      <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
        <div class="notification-dot" style:display={allRead ? "none" : undefined} style="width: 8px; height: 8px; border-radius: 50%; background: var(--accent-gold); flex-shrink: 0; margin-top: 6px;"></div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 500; color: var(--text);">💝 Giving</div>
          <div style="font-size: 14px; color: var(--text); margin-top: 2px;">Your monthly gift of $50 to St. Mary's processed</div>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap; margin-top: 4px;">Today</div>
    </button>
  </div>

  <!-- Earlier -->
  <div style="padding: 16px 0 4px;">
    <div class="section-title">Earlier</div>
  </div>
  <div class="card">
    <button type="button" class="notification-item pressable" style="display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 0.15s;" onmouseenter={(e) => (e.target as HTMLElement).style.background='var(--surface-active)'} onmouseleave={(e) => (e.target as HTMLElement).style.background='transparent'} onclick={() => { hideDetail('notifications'); showDetail('readings'); }}>
      <div style="width: 8px; flex-shrink: 0; margin-top: 6px;"></div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500; color: var(--text);">📖 Readings</div>
        <div style="font-size: 14px; color: var(--text); margin-top: 2px;">Today's readings are available</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap; margin-top: 4px;">Yesterday</div>
    </button>
    <button type="button" class="notification-item pressable" style="display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; cursor: pointer; transition: background 0.15s;" onmouseenter={(e) => (e.target as HTMLElement).style.background='var(--surface-active)'} onmouseleave={(e) => (e.target as HTMLElement).style.background='transparent'} onclick={() => { hideDetail('notifications'); showDetail('parish'); }}>
      <div style="width: 8px; flex-shrink: 0; margin-top: 6px;"></div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500; color: var(--text);">🛐 St. Joseph's</div>
        <div style="font-size: 14px; color: var(--text); margin-top: 2px;">Adoration schedule change for Friday</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap; margin-top: 4px;">2 days ago</div>
    </button>
  </div>

  <div style="height: 24px;"></div>
</div>
  </div>
{/if}
