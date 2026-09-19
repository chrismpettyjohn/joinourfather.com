<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showPrayer, prayers } from '../stores';

  const savedPrayers = $derived($prayers.filter((p) => p.isPublished).slice(0, 4));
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
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">{savedPrayers.length} saved</span>
    </div>
    <div class="card">
      {#each savedPrayers as prayer (prayer.id)}
        <button type="button" class="schedule-item pressable" onclick={() => showPrayer(prayer.slug)} style="cursor:pointer">
          <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">{prayer.icon}</div>
          <div style="flex: 1;">
            <div class="schedule-item-title">{prayer.name}</div>
            <div class="schedule-item-detail">{prayer.duration}{#if prayer.subtitle} · {prayer.subtitle}{/if}</div>
          </div>
          <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- Parishes -->
  <div style="padding: 16px 0 0;">
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin-bottom: 0;">Parishes</div>
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">2 saved</span>
    </div>
    <div class="card">
      <button type="button" class="schedule-item pressable" onclick={() => showDetail('parish')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">⛪</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Mary's</div>
          <div class="schedule-item-detail">Home parish · 0.3 mi</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </button>
      <button type="button" class="schedule-item pressable" onclick={() => showDetail('parish')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--secondary), var(--accent-blue));">⛪</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Joseph's</div>
          <div class="schedule-item-detail">1.2 mi</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </button>
    </div>
  </div>

  <!-- Saints -->
  <div style="padding: 16px 0 0;">
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin-bottom: 0;">Saints</div>
      <span style="font-size: 13px; color: var(--accent-gold); font-weight: 600;">1 saved</span>
    </div>
    <div class="card">
      <button type="button" class="schedule-item pressable" onclick={() => showDetail('saint')}>
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold-light), var(--accent-gold));">🕯️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Onuphrius</div>
          <div class="schedule-item-detail">Hermit · June 12</div>
        </div>
        <span style="font-size: 16px; color: var(--accent-gold);">📌</span>
      </button>
    </div>
  </div>

  <!-- Empty state notice -->
  <div style="text-align: center; padding: 24px 16px 32px; font-size: 13px; color: var(--text-secondary); line-height: 1.5;">
    Tap 📌 on any prayer, parish, or saint to save it here.
  </div>
</div>
</div>
{/if}
