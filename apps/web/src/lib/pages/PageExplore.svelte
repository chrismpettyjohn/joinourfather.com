<script lang="ts">
  import { showDetail } from '../stores';

  function selectChip(e: Event, className: string) {
    const target = e.currentTarget as HTMLElement;
    const parent = target.parentElement;
    if (parent) {
      parent.querySelectorAll('.chip').forEach(c => c.className = 'chip chip-gray');
    }
    target.className = 'chip ' + className;
  }
</script>

<div class="app-page active">
<!-- Search bar -->
<div class="search-bar" onclick={() => showDetail('search')}>
  <span class="search-bar-icon">🔍</span>
  <span class="search-bar-text">Search parishes, prayers, saints...</span>
</div>

<!-- Filter chips -->
<div class="filter-chips">
  <span class="chip chip-gold" onclick={(e) => selectChip(e, 'chip-gold')}>✝️ Mass</span>
  <span class="chip chip-purple" onclick={(e) => selectChip(e, 'chip-purple')}>🕊️ Confession</span>
  <span class="chip chip-primary" onclick={(e) => selectChip(e, 'chip-primary')}>🛐 Adoration</span>
  <span class="chip chip-gray" onclick={(e) => selectChip(e, 'chip-gold')}>⛪ RCIA</span>
  <span class="chip chip-gray" onclick={() => { showDetail('curious'); }}>❓ Curious?</span>
</div>

<div class="map-area" onclick={() => showDetail('map')} style="position: relative; overflow: hidden; cursor: pointer;">
  <iframe id="map-frame-explore" src="https://www.openstreetmap.org/export/embed.html?bbox=-86.28,41.66,-86.22,41.70&amp;layer=mapnik" style="width:100%; height:100%; border:0; position:absolute; top:0; left:0; pointer-events: none;" loading="lazy" title="Map"></iframe>
  <div class="map-user" style="top: 42%; left: 45%; transform: translate(-50%, -50%);"></div>
  <div class="map-locate" onclick={(e) => { e.stopPropagation(); showDetail('map'); }} style="z-index: 2;">🔍</div>
  <div style="position: absolute; inset: 0; background: linear-gradient(180deg, transparent 65%, rgba(0,0,0,0.06)); pointer-events: none;"></div>
</div>

<!-- Nearby section -->
<div style="padding: 0 16px;">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">Nearby</div>
    <div style="font-size: 12px; color: var(--accent-gold); font-weight: 500; cursor: pointer;" onclick={() => showDetail('search')}>See all ›</div>
  </div>
</div>

<!-- St. Mary's card -->
<div class="card card-padded" style="margin-bottom: 8px; cursor: pointer;" onclick={() => showDetail('parish')}>
  <div style="display: flex; align-items: center; gap: 10px;">
    <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
    <div style="flex: 1; min-width: 0;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <div style="font-size: 15px; font-weight: 600;">St. Mary's</div>
        <span style="font-size: 11px; background: var(--accent-gold); color: var(--primary); padding: 1px 6px; border-radius: 8px; font-weight: 700;">HOME</span>
      </div>
      <div style="font-size: 13px; color: var(--text-secondary);">0.3 mi · Mass at 5:30 PM</div>
    </div>
    <div style="font-size: 18px; color: var(--text-light);">›</div>
  </div>
</div>

<!-- St. Joseph's Chapel card -->
<div class="card card-padded" style="margin-bottom: 8px; cursor: pointer;" onclick={() => showDetail('parish')}>
  <div style="display: flex; align-items: center; gap: 10px;">
    <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
    <div style="flex: 1; min-width: 0;">
      <div style="font-weight: 600; font-size: 15px;">St. Joseph's Chapel</div>
      <div style="font-size: 13px; color: var(--text-secondary);">1.2 mi · Confession at 4 PM Sat</div>
    </div>
    <div style="font-size: 18px; color: var(--text-light);">›</div>
  </div>
</div>

<!-- Curious about Catholicism? card -->
<div style="margin: 0 16px 8px; background: linear-gradient(135deg, rgba(27,20,100,0.04), rgba(212,160,84,0.06)); border: 1.5px solid rgba(212,160,84,0.3); border-radius: 12px; padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">✨</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--primary);">Curious about Catholicism?</div>
    <div style="font-size: 13px; color: var(--text-secondary);">Take a gentle, no-pressure tour</div>
  </div>
  <div style="font-size: 16px; color: var(--accent-gold);">›</div>
</div>

<!-- Explore becoming Catholic card -->
<div style="margin: 0 16px 16px; background: linear-gradient(135deg, rgba(5,150,105,0.04), rgba(5,150,105,0.08)); border: 1.5px solid rgba(5,150,105,0.2); border-radius: 12px; padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">🕊️</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--success);">Explore becoming Catholic</div>
    <div style="font-size: 13px; color: var(--text-secondary);">2 parishes near you offer RCIA</div>
  </div>
  <div style="font-size: 16px; color: var(--success);">›</div>
</div>
</div>
