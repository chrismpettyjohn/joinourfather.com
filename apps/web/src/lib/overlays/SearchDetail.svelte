<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate } from '../stores';
</script>

{#if $activeDetail === 'search'}
<div class="detail-overlay" id="detail-search">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('search')}>←</button>
  <div class="detail-title">Search</div>
</div>
<div class="detail-body">
  <!-- Search input -->
  <div style="padding: 12px 16px 0;">
    <div style="display: flex; align-items: center; background: #F3F4F6; border-radius: 12px; padding: 10px 14px;">
      <span style="margin-right: 8px;">🔍</span>
      <input type="text" value="confession" readonly style="border: none; background: transparent; font-size: 14px; color: var(--text); outline: none; width: 100%; font-family: 'Inter', sans-serif;">
    </div>
  </div>

  <!-- Filter chips -->
  <div class="filter-chips" style="padding: 10px 16px 8px;">
    <span class="chip active-chip" onclick={(e) => { e.currentTarget.parentElement.querySelectorAll('.chip').forEach(c => c.className='chip chip-gray'); e.currentTarget.className='chip active-chip'; }}>All</span>
    <span class="chip chip-gray" onclick={(e) => { e.currentTarget.parentElement.querySelectorAll('.chip').forEach(c => c.className='chip chip-gray'); e.currentTarget.className='chip active-chip'; }}>Parishes</span>
    <span class="chip chip-gray" onclick={(e) => { e.currentTarget.parentElement.querySelectorAll('.chip').forEach(c => c.className='chip chip-gray'); e.currentTarget.className='chip active-chip'; }}>Prayers</span>
    <span class="chip chip-gray" onclick={(e) => { e.currentTarget.parentElement.querySelectorAll('.chip').forEach(c => c.className='chip chip-gray'); e.currentTarget.className='chip active-chip'; }}>Saints</span>
  </div>

  <!-- Parishes section -->
  <div style="padding: 8px 0 0;">
    <div class="section-title">Parishes</div>
  </div>
  <div class="card card-padded" style="margin-bottom: 8px; cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="display: flex; align-items: center; gap: 10px;">
      <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600;">St. Mary's</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Confessions Mon-Fri 3-4PM, Sat 4-5PM</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap;">0.3 mi</div>
      <div style="font-size: 18px; color: var(--text-light);">›</div>
    </div>
  </div>
  <div class="card card-padded" style="cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="display: flex; align-items: center; gap: 10px;">
      <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600;">Cathedral of St. Patrick</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Confessions Sat 3:30-4:30PM</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap;">2.1 mi</div>
      <div style="font-size: 18px; color: var(--text-light);">›</div>
    </div>
  </div>

  <!-- Prayers section -->
  <div style="padding: 16px 0 0;">
    <div class="section-title">Prayers</div>
  </div>
  <div class="card" style="cursor: pointer;" onclick={() => showDetail('prayer')}>
    <div class="schedule-item">
      <div class="schedule-icon" style="background: linear-gradient(135deg, var(--secondary), var(--accent-blue));">🕊️</div>
      <div style="flex: 1;">
        <div class="schedule-item-title">Prayer Before Confession</div>
        <div class="schedule-item-detail">A prayer to prepare your heart for the sacrament of reconciliation</div>
      </div>
    </div>
  </div>
  <div class="card" style="cursor: pointer;" onclick={() => showDetail('prayer')}>
    <div class="schedule-item">
      <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">✝️</div>
      <div style="flex: 1;">
        <div class="schedule-item-title">Act of Contrition</div>
        <div class="schedule-item-detail">O my God, I am heartily sorry for having offended thee...</div>
      </div>
    </div>
  </div>

  <!-- No more results -->
  <div style="text-align: center; padding: 24px 16px 32px; font-size: 13px; color: var(--text-light);">No more results</div>
</div>
</div>
{/if}
