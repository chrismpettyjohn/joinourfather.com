<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showPrayer, prayers } from '../stores';

  const prayerResults = $derived($prayers.filter((p) => p.isPublished).slice(0, 2));

  // The chips used to swap each other's className through
  // `e.currentTarget.parentElement.querySelectorAll(...)`, which is typed nullable
  // and reached across siblings to do it. Which chip is active is state.
  const filters = ['All', 'Parishes', 'Prayers', 'Saints'];
  let activeFilter = $state('All');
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
    {#each filters as filter (filter)}
      <button
        type="button"
        class="chip {activeFilter === filter ? 'active-chip' : 'chip-gray'}"
        aria-pressed={activeFilter === filter}
        onclick={() => (activeFilter = filter)}
      >{filter}</button>
    {/each}
  </div>

  <!-- Parishes section -->
  <div style="padding: 8px 0 0;">
    <div class="section-title">Parishes</div>
  </div>
  <button type="button" class="card card-padded pressable" style="margin-bottom: 8px; cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="display: flex; align-items: center; gap: 10px;">
      <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600;">St. Mary's</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Confessions Mon-Fri 3-4PM, Sat 4-5PM</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap;">0.3 mi</div>
      <div style="font-size: 18px; color: var(--text-light);">›</div>
    </div>
  </button>
  <button type="button" class="card card-padded pressable" style="cursor: pointer;" onclick={() => showDetail('parish')}>
    <div style="display: flex; align-items: center; gap: 10px;">
      <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600;">Cathedral of St. Patrick</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Confessions Sat 3:30-4:30PM</div>
      </div>
      <div style="font-size: 12px; color: var(--text-light); white-space: nowrap;">2.1 mi</div>
      <div style="font-size: 18px; color: var(--text-light);">›</div>
    </div>
  </button>

  <!-- Prayers section -->
  <div style="padding: 16px 0 0;">
    <div class="section-title">Prayers</div>
  </div>
  {#each prayerResults as prayer (prayer.id)}
    <button type="button" class="card pressable" style="cursor: pointer;" onclick={() => showPrayer(prayer.slug)}>
      <div class="schedule-item">
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));">{prayer.icon}</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">{prayer.name}</div>
          <div class="schedule-item-detail">{prayer.subtitle}{#if prayer.subtitle && prayer.duration} · {/if}{prayer.duration}</div>
        </div>
      </div>
    </button>
  {/each}

  <!-- No more results -->
  <div style="text-align: center; padding: 24px 16px 32px; font-size: 13px; color: var(--text-light);">No more results</div>
</div>
</div>
{/if}
