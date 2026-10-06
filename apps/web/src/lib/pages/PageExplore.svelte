<script lang="ts">
  import { onMount } from 'svelte';
  import { showDetail, selectParish, parishSDK, requestLocation } from '../stores';
  import { dragScroll } from '../actions';
  import { PARISHES } from '../data';
  import ParishMap from '../components/ParishMap.svelte';
  import ServiceIcon from '../components/ServiceIcon.svelte';
  import type { MapParish } from '../types';
  import type { ParishWire } from '@ourfather/types';

  // Parishes plotted on the Explore preview map. Falls back to the local demo
  // data when the API has nothing with coordinates yet.
  $: mapParishes = (parishes.length ? parishes : (Object.values(PARISHES) as unknown as ParishWire[]))
    .filter((p) => p.latitude != null && p.longitude != null)
    .map(
      (p): MapParish => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        gradient: p.gradient,
        latitude: p.latitude,
        longitude: p.longitude,
        distance: p.distance,
      }),
    );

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
    // Ask once for location so both the preview and full map can center on the
    // visitor as soon as Explore opens.
    requestLocation();
  });
</script>

<div class="app-page active">
<!-- Search bar -->
<button type="button" class="search-bar pressable" onclick={() => showDetail('search')}>
  <span class="search-bar-icon">🔍</span>
  <span class="search-bar-text">Search parishes, prayers, saints...</span>
</button>

<!-- Filter chips -->
<div class="filter-chips" use:dragScroll>
  <button type="button" class="chip {selectedTags.includes('Mass') ? 'chip-gold' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Mass')}><ServiceIcon name="Mass" size={14} />Mass</button>
  <button type="button" class="chip {selectedTags.includes('Confession') ? 'chip-purple' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Confession')}><ServiceIcon name="Confession" size={14} />Confession</button>
  <button type="button" class="chip {selectedTags.includes('Adoration') ? 'chip-primary' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Adoration')}><ServiceIcon name="Adoration" size={14} />Adoration</button>
  <button type="button" class="chip {selectedTags.includes('Accessible') ? 'chip-gold' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Accessible')}>♿ Accessible</button>
  <button type="button" class="chip {selectedTags.includes('Children\'s Liturgy') ? 'chip-purple' : 'chip-gray'} pressable-inline" onclick={() => toggleTag('Children\'s Liturgy')}>🧒 Cry Room</button>
  <button type="button" class="chip chip-gray pressable-inline" onclick={() => { showDetail('curious'); }}>❓ Curious?</button>
</div>

<div class="map-preview">
  <div class="map-preview-map">
    <ParishMap parishes={mapParishes} interactive={false} autoLocate={true} showLocateButton={false} />
  </div>
  <button type="button" class="map-preview-hit pressable" aria-label="Open the full map" onclick={() => showDetail('map')}>
    <span class="map-preview-pill">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style="margin-right:6px;">
        <path d="M9 20l-5.5 2V6L9 4m0 16l6-2m-6 2V4m6 14l5.5 2V4l-5.5-2m0 16V2m0 0L9 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      Open map
    </span>
  </button>
</div>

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
          <div style="width: 44px; height: 44px; background: {parish.gradient || 'var(--primary)'}; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">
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
<button type="button" class="pressable" style="margin: 8px 16px 8px; background: var(--warning-light); box-shadow: var(--shadow); border-radius: var(--radius); padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">✨</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--primary);">Curious about Catholicism?</div>
    <div style="font-size: 13px; color: var(--text-secondary);">Take a gentle, no-pressure tour</div>
  </div>
  <div style="font-size: 16px; color: var(--accent-gold);">›</div>
</button>

<!-- Explore becoming Catholic card -->
<button type="button" class="pressable" style="margin: 0 16px 16px; background: var(--success-light); box-shadow: var(--shadow); border-radius: var(--radius); padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;" onclick={() => showDetail('curious')}>
  <div style="font-size: 28px;">🕊️</div>
  <div style="flex: 1;">
    <div style="font-size: 14px; font-weight: 600; color: var(--success);">Explore becoming Catholic</div>
    <div style="font-size: 13px; color: var(--text-secondary);">2 parishes near you offer RCIA</div>
  </div>
  <div style="font-size: 16px; color: var(--success);">›</div>
</button>
</div>
