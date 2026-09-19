<script lang="ts">
  import { onMount } from 'svelte';
  import { showDetail, selectParish, parishSDK } from '../stores';
  import { PARISHES } from '../data';
  import type { ParishWire } from '@ourfather/types';

  let selectedTags: string[] = [];
  let parishes: ParishWire[] = [];
  let loading = true;

  async function loadParishes() {
    loading = true;
    try {
      const res = await parishSDK.list(1, 20, selectedTags);
      if (res && res.data && res.data.length > 0) {
        parishes = res.data;
      } else {
        // Fallback to local mock data filtered by tag
        parishes = Object.values(PARISHES).filter(p => {
          if (selectedTags.length === 0) return true;
          return selectedTags.some(t => {
            return p.tags.some(pt => pt.toLowerCase().includes(t.toLowerCase()));
          });
        }) as unknown as ParishWire[];
      }
    } catch (err) {
      console.error('Failed to load parishes', err);
      parishes = Object.values(PARISHES).filter(p => {
        if (selectedTags.length === 0) return true;
        return selectedTags.some(t => p.tags.some(pt => pt.toLowerCase().includes(t.toLowerCase())));
      }) as unknown as ParishWire[];
    } finally {
      loading = false;
    }
  }

  function toggleTag(tag: string) {
    if (selectedTags.includes(tag)) {
      selectedTags = selectedTags.filter(t => t !== tag);
    } else {
      selectedTags = [...selectedTags, tag];
    }
    loadParishes();
  }

  onMount(() => {
    loadParishes();
  });
</script>

<div class="app-page active">
<!-- Search bar -->
<button type="button" class="search-bar pressable" onclick={() => showDetail('search')}>
  <span class="search-bar-icon">🔍</span>
  <span class="search-bar-text">Search parishes, prayers, saints...</span>
</button>

<!-- Filter chips -->
<div class="filter-chips">
  <button type="button" class="chip {selectedTags.includes('Mass') ? 'chip-gold' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Mass')}>✝️ Mass</button>
  <button type="button" class="chip {selectedTags.includes('Confession') ? 'chip-purple' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Confession')}>🕊️ Confession</button>
  <button type="button" class="chip {selectedTags.includes('Adoration') ? 'chip-primary' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Adoration')}>🛐 Adoration</button>
  <button type="button" class="chip {selectedTags.includes('Accessible') ? 'chip-gold' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Accessible')}>♿ Accessible</button>
  <button type="button" class="chip {selectedTags.includes('Children\'s Liturgy') ? 'chip-purple' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Children\'s Liturgy')}>🧒 Cry Room</button>
  <button type="button" class="chip chip-gray pressable-inline" onclick={() => { showDetail('curious'); }}>❓ Curious?</button>
</div>

<button type="button" class="map-area pressable" aria-label="Open the map" onclick={() => showDetail('map')} style="position: relative; overflow: hidden; cursor: pointer;">
  <iframe id="map-frame-explore" src="https://www.openstreetmap.org/export/embed.html?bbox=-86.28,41.66,-86.22,41.70&amp;layer=mapnik" style="width:100%; height:100%; border:0; position:absolute; top:0; left:0; pointer-events: none;" loading="lazy" title="Map"></iframe>
  <div class="map-user" style="top: 42%; left: 45%; transform: translate(-50%, -50%);"></div>
  <span class="map-locate" style="z-index: 2;">🔍</span>
  <div style="position: absolute; inset: 0; background: linear-gradient(180deg, transparent 65%, rgba(0,0,0,0.06)); pointer-events: none;"></div>
</button>

<!-- Nearby section -->
<div style="padding: 0 16px;">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">Parishes</div>
    <button type="button" class="pressable-tight" style="font-size: 12px; color: var(--accent-gold); font-weight: 500; cursor: pointer;" onclick={() => showDetail('search')}>See all ›</button>
  </div>
</div>

<!-- Dynamic Parish List -->
<div style="padding: 0 16px;">
  {#if loading}
    <div style="text-align: center; padding: 20px; color: var(--text-light);">Loading parishes...</div>
  {:else if parishes.length === 0}
    <div style="text-align: center; padding: 20px; color: var(--text-light);">No parishes match these filters.</div>
  {:else}
    {#each parishes as parish}
      <button type="button" class="card card-padded pressable" style="margin-bottom: 8px; cursor: pointer;" onclick={() => { selectParish(parish.id); showDetail('parish'); }}>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 44px; height: 44px; background: linear-gradient(135deg, {parish.gradient || 'var(--primary), var(--accent-gold)'}); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">
            {parish.avatar || '⛪'}
          </div>
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <div style="font-size: 15px; font-weight: 600; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">{parish.name}</div>
              {#if parish.label === 'Home parish' || parish.label === 'Following'}
                <span style="font-size: 11px; background: var(--accent-gold); color: var(--primary); padding: 1px 6px; border-radius: 8px; font-weight: 700; flex-shrink: 0;">{parish.label.toUpperCase()}</span>
              {/if}
            </div>
            <div style="font-size: 13px; color: var(--text-secondary); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
              {parish.distance || '0.3 mi'} · {parish.about || ''}
            </div>
          </div>
          <div style="font-size: 18px; color: var(--text-light);">›</div>
        </div>
      </button>
    {/each}
  {/if}
</div>

<!-- Curious about Catholicism? card -->
<button type="button" class="pressable" style="margin: 8px 16px 8px; background: linear-gradient(135deg, rgba(27,20,100,0.04), rgba(212,160,84,0.06)); border: 1.5px solid rgba(212,160,84,0.3); border-radius: 12px; padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">✨</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--primary);">Curious about Catholicism?</div>
    <div style="font-size: 13px; color: var(--text-secondary);">Take a gentle, no-pressure tour</div>
  </div>
  <div style="font-size: 16px; color: var(--accent-gold);">›</div>
</button>

<!-- Explore becoming Catholic card -->
<button type="button" class="pressable" style="margin: 0 16px 16px; background: linear-gradient(135deg, rgba(5,150,105,0.04), rgba(5,150,105,0.08)); border: 1.5px solid rgba(5,150,105,0.2); border-radius: 12px; padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">🕊️</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--success);">Explore becoming Catholic</div>
    <div style="font-size: 13px; color: var(--text-secondary);">2 parishes near you offer RCIA</div>
  </div>
  <div style="font-size: 16px; color: var(--success);">›</div>
</button>
</div>
