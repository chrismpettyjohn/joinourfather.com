<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { activeDetail, hideDetail, selectParish, parishSDK, selectedParish, showDetail, userLocation } from '../stores';
  import { dragScroll } from '../actions';
  import { PARISHES } from '../data';
  import ParishMap from '../components/ParishMap.svelte';
  import ServiceIcon from '../components/ServiceIcon.svelte';
  import type { MapParish } from '../types';

  let parishes: MapParish[] = [];
  let selectedId: string | null = null;
  let mapRef: ParishMap;

  // --- Filters ---
  let query = '';
  // Mass is offered by every parish; Confession / Adoration are matched off the
  // parish's tags. Selecting several narrows the list (all must be offered).
  const SERVICES = [
    { key: 'Mass', label: 'Mass' },
    { key: 'Confession', label: 'Confession' },
    { key: 'Adoration', label: 'Adoration' },
  ] as const;
  type ServiceKey = (typeof SERVICES)[number]['key'];
  let active: ServiceKey[] = [];

  const rowEls: Record<string, HTMLElement> = {};

  function offers(p: MapParish, key: ServiceKey): boolean {
    if (key === 'Mass') return true; // every parish celebrates Mass
    const tags = p.tags || [];
    return tags.some((t) => t.toLowerCase().includes(key.toLowerCase()));
  }

  function serviceChips(p: MapParish): { key: ServiceKey; label: string }[] {
    return SERVICES.filter((s) => offers(p, s.key)).map((s) => ({ key: s.key, label: s.label }));
  }

  $: filtered = parishes.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesText =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.about || '').toLowerCase().includes(q) ||
      (p.address || '').toLowerCase().includes(q);
    const matchesServices = active.every((k) => offers(p, k));
    return matchesText && matchesServices;
  });

  $: selected = filtered.find((p) => p.id === selectedId) || null;

  function toMapParish(p: any): MapParish {
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      gradient: p.gradient,
      latitude: p.latitude,
      longitude: p.longitude,
      distance: p.distance,
      about: p.about,
      label: p.label,
      tags: p.tags,
      address: p.address,
    };
  }

  async function load() {
    const local = Object.values(PARISHES).map(toMapParish);
    try {
      const res = await parishSDK.list(1, 50, []);
      if (res && res.data && res.data.length > 0) {
        const withCoords = res.data.map(toMapParish).filter((p) => p.latitude != null);
        parishes = withCoords.length > 0 ? withCoords : local;
      } else {
        parishes = local;
      }
    } catch {
      parishes = local;
    }
    // Default selection to the home/primary parish if it's on the map.
    const current = $selectedParish;
    selectedId = parishes.find((p) => p.id === current)?.id ?? parishes[0]?.id ?? null;
  }

  async function pick(id: string) {
    selectedId = id;
    mapRef?.flyToParish(id);
    await tick();
    rowEls[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function handleSelect(e: CustomEvent<string>) {
    pick(e.detail);
  }

  function toggleService(key: ServiceKey) {
    active = active.includes(key) ? active.filter((k) => k !== key) : [...active, key];
  }

  function clearFilters() {
    query = '';
    active = [];
  }

  function openParish(id: string) {
    selectParish(id);
    showDetail('parish');
  }

  // If the current selection falls out of the filtered set, drop it so the
  // sheet reflects what's actually on the map.
  $: if (selectedId && !filtered.some((p) => p.id === selectedId)) {
    selectedId = filtered[0]?.id ?? null;
  }

  $: hasFilters = query.trim().length > 0 || active.length > 0;

  onMount(load);
</script>

{#if $activeDetail === 'map'}
  <div class="detail-overlay map-overlay" id="detail-map">
    <!-- Live map fills the screen -->
    <div class="map-overlay-canvas">
      <ParishMap
        bind:this={mapRef}
        parishes={filtered}
        {selectedId}
        interactive={true}
        autoLocate={true}
        showLocateButton={false}
        on:select={handleSelect}
      />
    </div>

    <!-- Floating glass controls: search + service filters -->
    <div class="map-controls">
      <div class="map-search-row">
        <button type="button" class="map-glass-btn" aria-label="Back" onclick={() => hideDetail('map')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div class="map-search">
          <svg class="map-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2.2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
          </svg>
          <input
            type="text"
            class="map-search-input"
            placeholder="Search parishes"
            bind:value={query}
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
          />
          {#if query}
            <button type="button" class="map-search-clear" aria-label="Clear search" onclick={() => (query = '')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.18" />
                <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          {/if}
        </div>
      </div>

      <div class="map-filter-row" use:dragScroll>
        {#each SERVICES as s}
          <button
            type="button"
            class="map-filter {active.includes(s.key) ? 'is-active' : ''}"
            aria-pressed={active.includes(s.key)}
            onclick={() => toggleService(s.key)}
          >
            <span class="map-filter-icon"><ServiceIcon name={s.key} size={15} /></span>{s.label}
          </button>
        {/each}
      </div>
    </div>

    <!-- Results bottom sheet -->
    <div class="map-sheet">
      <!-- "My location" control — hugs the bottom-right, just above the sheet.
           Reads as a blue iOS-style locator ("this is you") and fills solid
           once we have a position fix. -->
      <button
        type="button"
        class="map-locate-btn {$userLocation ? 'is-located' : ''}"
        aria-label="Show my location"
        title="My location"
        onclick={() => mapRef?.locate()}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 3.3c.5-.2 1.1.4.9.9l-7 17.2c-.3.6-1.1.6-1.3-.1l-2.2-6.3a1 1 0 0 0-.6-.6l-6.3-2.2c-.7-.2-.7-1 -.1-1.3l17.2-7z" />
        </svg>
      </button>
      <div class="map-sheet-grabber"></div>
      <div class="map-sheet-count">
        {filtered.length}
        {filtered.length === 1 ? 'parish' : 'parishes'}
        {hasFilters ? 'match' : 'nearby'}
      </div>
      <div class="map-sheet-list">
        {#if filtered.length === 0}
          <div class="map-sheet-empty">
            <div class="map-sheet-empty-emoji">🔍</div>
            <div>No parishes match your filters.</div>
            <button type="button" class="map-sheet-empty-btn" onclick={clearFilters}>Clear filters</button>
          </div>
        {:else}
          {#each filtered as p (p.id)}
            <div
              class="map-row {p.id === selectedId ? 'is-selected' : ''}"
              bind:this={rowEls[p.id]}
            >
              <button type="button" class="map-row-main" onclick={() => pick(p.id)}>
                <div class="map-row-avatar" style="background: {p.gradient || 'var(--primary)'};">
                  {p.avatar || '⛪'}
                </div>
                <div class="map-row-text">
                  <div class="map-row-name">{p.name}</div>
                  <div class="map-row-meta">
                    {p.distance || 'Nearby'}{p.label ? ' · ' + p.label : ''}
                  </div>
                  <div class="map-row-services">
                    {#each serviceChips(p) as c}
                      <span class="map-row-chip"><ServiceIcon name={c.key} size={12} />{c.label}</span>
                    {/each}
                  </div>
                </div>
              </button>
              <button type="button" class="map-row-view" onclick={() => openParish(p.id)}>View</button>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .map-overlay {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 0;
  }
  .map-overlay-canvas {
    position: absolute;
    inset: 0;
  }

  /* ---- Floating glass controls ---- */
  .map-controls {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 600;
    padding: calc(12px + var(--safe-top)) 12px 0;
    pointer-events: none;
  }
  .map-search-row {
    display: flex;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
  }
  .map-glass-btn {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.82);
    backdrop-filter: blur(18px) saturate(1.6);
    -webkit-backdrop-filter: blur(18px) saturate(1.6);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.14), inset 0 0 0 0.5px rgba(255, 255, 255, 0.6);
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.12s ease;
  }
  .map-glass-btn:active {
    transform: scale(0.9);
  }
  .map-search {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    padding: 0 14px;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.82);
    backdrop-filter: blur(18px) saturate(1.6);
    -webkit-backdrop-filter: blur(18px) saturate(1.6);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.14), inset 0 0 0 0.5px rgba(255, 255, 255, 0.6);
  }
  .map-search-icon {
    color: var(--text-secondary);
    flex-shrink: 0;
  }
  .map-search-input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    font-family: inherit;
    font-size: 15px;
    color: var(--text);
    outline: none;
  }
  .map-search-input::placeholder {
    color: var(--text-light);
  }
  .map-search-clear {
    border: none;
    background: transparent;
    color: var(--text-secondary);
    padding: 0;
    display: flex;
    cursor: pointer;
    flex-shrink: 0;
  }

  .map-filter-row {
    display: flex;
    gap: 8px;
    margin-top: 10px;
    padding-bottom: 2px;
    overflow-x: auto;
    pointer-events: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .map-filter-row::-webkit-scrollbar {
    display: none;
  }
  .map-filter {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    height: 36px;
    padding: 0 15px;
    border: none;
    border-radius: 18px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    white-space: nowrap;
    color: var(--text);
    background: rgba(255, 255, 255, 0.82);
    backdrop-filter: blur(18px) saturate(1.6);
    -webkit-backdrop-filter: blur(18px) saturate(1.6);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12), inset 0 0 0 0.5px rgba(255, 255, 255, 0.5);
    cursor: pointer;
    transition: transform 0.12s ease, background 0.18s ease, color 0.18s ease;
  }
  .map-filter:active {
    transform: scale(0.94);
  }
  .map-filter-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .map-filter.is-active {
    background: var(--primary);
    color: #fff;
    box-shadow: 0 3px 14px rgba(123, 34, 49, 0.4), inset 0 0 0 0.5px rgba(255, 255, 255, 0.2);
  }

  /* ---- "My location" control — hugs the bottom-right above the sheet ---- */
  .map-locate-btn {
    position: absolute;
    right: 10px;
    top: -56px;
    z-index: 590;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.86);
    backdrop-filter: blur(16px) saturate(1.5);
    -webkit-backdrop-filter: blur(16px) saturate(1.5);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18), inset 0 0 0 0.5px rgba(255, 255, 255, 0.6);
    color: #1a73e8;
    cursor: pointer;
    transition: transform 0.12s ease, background 0.18s ease, color 0.18s ease;
  }
  .map-locate-btn:active {
    transform: scale(0.94);
  }
  /* Solid blue once we have a fix — the universal "this is you" state. */
  .map-locate-btn.is-located {
    background: #1a73e8;
    color: #fff;
    box-shadow: 0 4px 16px rgba(26, 115, 232, 0.5), inset 0 0 0 0.5px rgba(255, 255, 255, 0.25);
  }

  /* ---- Results sheet ---- */
  .map-sheet {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 600;
    display: flex;
    flex-direction: column;
    max-height: 44%;
    padding: 8px 10px calc(8px + var(--safe-bottom));
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(28px) saturate(1.7);
    -webkit-backdrop-filter: blur(28px) saturate(1.7);
    border-radius: 24px 24px 0 0;
    box-shadow: 0 -8px 36px rgba(0, 0, 0, 0.18), inset 0 0 0 0.5px rgba(255, 255, 255, 0.5);
    animation: mapSheetUp 0.34s cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes mapSheetUp {
    from {
      transform: translateY(40px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
  .map-sheet-grabber {
    width: 38px;
    height: 5px;
    border-radius: 3px;
    background: var(--border);
    margin: 2px auto 8px;
    flex-shrink: 0;
  }
  .map-sheet-count {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-secondary);
    padding: 0 10px 8px;
    flex-shrink: 0;
  }
  .map-sheet-list {
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 4px;
  }

  .map-row {
    display: flex;
    align-items: stretch;
    gap: 8px;
    border-radius: 16px;
    padding: 4px;
    transition: background 0.18s ease;
  }
  .map-row.is-selected {
    background: var(--surface-sunken);
    box-shadow: inset 0 0 0 1.5px var(--primary);
  }
  .map-row-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    border: none;
    background: transparent;
    padding: 8px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
  }
  .map-row-avatar {
    width: 46px;
    height: 46px;
    border-radius: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: #fff;
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
  .map-row-text {
    flex: 1;
    min-width: 0;
  }
  .map-row-name {
    font-size: 15px;
    font-weight: 700;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .map-row-meta {
    font-size: 12.5px;
    color: var(--text-secondary);
    margin-top: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .map-row-services {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 6px;
  }
  .map-row-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-secondary);
    background: var(--surface-sunken);
    padding: 3px 8px;
    border-radius: 9px;
    white-space: nowrap;
  }
  .map-row.is-selected .map-row-chip {
    background: rgba(255, 255, 255, 0.7);
  }
  .map-row-view {
    flex-shrink: 0;
    align-self: center;
    border: none;
    background: var(--primary);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    padding: 9px 16px;
    border-radius: 18px;
    cursor: pointer;
    transition: transform 0.12s ease;
  }
  .map-row-view:active {
    transform: scale(0.94);
  }

  .map-sheet-empty {
    text-align: center;
    padding: 28px 16px 20px;
    color: var(--text-secondary);
    font-size: 14px;
  }
  .map-sheet-empty-emoji {
    font-size: 30px;
    margin-bottom: 8px;
  }
  .map-sheet-empty-btn {
    margin-top: 14px;
    border: none;
    background: var(--primary);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    padding: 9px 18px;
    border-radius: 18px;
    cursor: pointer;
  }

  /* ---- Dark / royal theming ---- */
  :global([data-theme='dark']) .map-glass-btn,
  :global([data-theme='royal']) .map-glass-btn,
  :global([data-theme='dark']) .map-search,
  :global([data-theme='royal']) .map-search,
  :global([data-theme='dark']) .map-filter,
  :global([data-theme='royal']) .map-filter,
  :global([data-theme='dark']) .map-locate-btn,
  :global([data-theme='royal']) .map-locate-btn {
    background: rgba(44, 38, 32, 0.82);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4), inset 0 0 0 0.5px rgba(255, 255, 255, 0.08);
  }
  :global([data-theme='dark']) .map-locate-btn,
  :global([data-theme='royal']) .map-locate-btn {
    color: #5aa0ff;
  }
  :global([data-theme='dark']) .map-locate-btn.is-located,
  :global([data-theme='royal']) .map-locate-btn.is-located {
    background: #1a73e8;
    color: #fff;
    box-shadow: 0 4px 16px rgba(26, 115, 232, 0.55), inset 0 0 0 0.5px rgba(255, 255, 255, 0.25);
  }
  :global([data-theme='dark']) .map-filter.is-active,
  :global([data-theme='royal']) .map-filter.is-active {
    background: var(--primary);
    color: #fff;
  }
  :global([data-theme='dark']) .map-sheet,
  :global([data-theme='royal']) .map-sheet {
    background: rgba(36, 31, 25, 0.92);
    box-shadow: 0 -8px 36px rgba(0, 0, 0, 0.5), inset 0 0 0 0.5px rgba(255, 255, 255, 0.08);
  }
  :global([data-theme='dark']) .map-row.is-selected .map-row-chip,
  :global([data-theme='royal']) .map-row.is-selected .map-row-chip {
    background: rgba(255, 255, 255, 0.1);
  }
</style>
