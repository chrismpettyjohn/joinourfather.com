<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate } from '../stores';
</script>

{#if $activeDetail === 'bookmarks'}
<div class="detail-overlay" id="detail-bookmarks">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('bookmarks')}>←</button>
  <div class="detail-title">Bookmarks</div>
</div>
<div class="detail-body">
  <!-- Prayers -->
  <div style="padding: 16px 0 0;">
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin-bottom: 0;">Prayers</div>
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">4 saved</span>
    </div>
    <div class="card">
      <div class="schedule-item" onclick={() => showDetail('prayer')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">✝️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Our Father</div>
          <div class="schedule-item-detail">1 min · Saved Jun 10</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
      <div class="schedule-item" onclick={() => showDetail('prayer')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold), #C89530);">🌹</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Hail Mary</div>
          <div class="schedule-item-detail">1 min · Saved Jun 8</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
      <div class="schedule-item" onclick={() => showDetail('prayer')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--primary-light));">📿</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Holy Rosary</div>
          <div class="schedule-item-detail">20 min · Saved Jun 5</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
      <div class="schedule-item" onclick={() => showDetail('prayer')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-blue), var(--secondary));">🛡️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Michael Prayer</div>
          <div class="schedule-item-detail">&lt; 1 min · Saved May 20</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
    </div>
  </div>

  <!-- Parishes -->
  <div style="padding: 16px 0 0;">
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin-bottom: 0;">Parishes</div>
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">2 saved</span>
    </div>
    <div class="card">
      <div class="schedule-item" onclick={() => showDetail('parish')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">⛪</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Mary's</div>
          <div class="schedule-item-detail">Home parish · 0.3 mi</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
      <div class="schedule-item" onclick={() => showDetail('parish')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--secondary), var(--accent-blue));">⛪</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Joseph's</div>
          <div class="schedule-item-detail">1.2 mi</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
    </div>
  </div>

  <!-- Saints -->
  <div style="padding: 16px 0 0;">
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin-bottom: 0;">Saints</div>
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">1 saved</span>
    </div>
    <div class="card">
      <div class="schedule-item" onclick={() => showDetail('saint')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold-light), var(--accent-gold));">🕯️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Onuphrius</div>
          <div class="schedule-item-detail">Hermit · June 12</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </div>
    </div>
  </div>

  <!-- Empty state notice -->
  <div style="text-align: center; padding: 24px 16px 32px; font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
    Tap 📌 on any prayer, parish, or saint to save it here.
  </div>
</div>
</div>
{/if}
