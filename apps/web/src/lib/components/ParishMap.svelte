<script lang="ts">
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { userLocation, requestLocation } from '../stores';
  import type { MapParish } from '../types';

  // Leaflet is loaded globally from the CDN (<script> in index.html). We avoid
  // bundling @types/leaflet and treat the global as `any`.
  type LeafletMap = any;
  type LeafletLayer = any;
  const L: any = (window as any).L;

  export let parishes: MapParish[] = [];
  export let selectedId: string | null = null;
  /** When false the map is a static preview — no panning, zooming or control. */
  export let interactive: boolean = true;
  /** Ask the browser for the visitor's location and fly to it once resolved. */
  export let autoLocate: boolean = true;
  /** Render the floating "locate me" button (full-screen map only). */
  export let showLocateButton: boolean = true;

  const dispatch = createEventDispatcher<{ select: string }>();

  // South Bend, IN — the demo parishes' neighbourhood, used until we have a
  // real location to center on.
  const FALLBACK_CENTER: [number, number] = [41.6764, -86.252];

  let container: HTMLDivElement;
  let map: LeafletMap | null = null;
  let tileLayer: LeafletLayer | null = null;
  let markers = new Map<string, LeafletLayer>();
  let userMarker: LeafletLayer | null = null;
  let userCircle: LeafletLayer | null = null;
  // Set only when the visitor explicitly asks to be located, so we never pan
  // away from the parishes on our own (the demo data lives in South Bend).
  let pendingLocate = false;
  let locating = false;

  // Key-free OpenStreetMap tiles. We mute them in light mode and invert them in
  // dark/royal mode (see `.leaflet-tile-pane` in app.css) for a clean, muted,
  // Apple-Maps-like surface without depending on a gated tile provider.
  const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  /** Resolve a `var(--token)` gradient to a concrete color for canvas drawing. */
  function resolveColor(gradient?: string): string {
    if (!gradient) return getVar('--primary');
    const match = gradient.match(/var\((--[a-z0-9-]+)\)/i);
    if (match) return getVar(match[1]);
    return gradient;
  }
  function getVar(name: string): string {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || '#7b2231';
  }

  // A bold, high-contrast church marker that sits right on the address. The tip
  // of the pin is the anchor point, so it reads as "the church is here".
  function makeIcon(p: MapParish, selected: boolean) {
    const color = resolveColor(p.gradient);
    return L.divIcon({
      className: '',
      html:
        `<div class="parish-pin${selected ? ' selected' : ''}" style="--pin:${color}">` +
        `<div class="parish-pin-head">` +
        `<span class="parish-pin-disc"><span class="parish-pin-emoji">${p.avatar || '⛪'}</span></span>` +
        `</div>` +
        `<span class="parish-pin-tip"></span>` +
        `<span class="parish-pin-ground"></span>` +
        `</div>`,
      iconSize: [48, 60],
      iconAnchor: [24, 58],
      popupAnchor: [0, -54],
    });
  }

  function renderParishes() {
    if (!map) return;
    const seen = new Set<string>();

    for (const p of parishes) {
      if (typeof p.latitude !== 'number' || typeof p.longitude !== 'number') continue;
      seen.add(p.id);
      const selected = p.id === selectedId;
      const latlng: [number, number] = [p.latitude, p.longitude];

      let marker = markers.get(p.id);
      if (!marker) {
        marker = L.marker(latlng, {
          icon: makeIcon(p, selected),
          riseOnHover: true,
          keyboard: false,
        }).addTo(map);
        marker.on('click', () => dispatch('select', p.id));
        markers.set(p.id, marker);
      } else {
        marker.setLatLng(latlng).setIcon(makeIcon(p, selected));
      }
      if (selected) marker.setZIndexOffset(1000);
      else marker.setZIndexOffset(0);
    }

    // Drop markers for parishes no longer present (e.g. filtered out).
    for (const id of [...markers.keys()]) {
      if (!seen.has(id)) {
        map.removeLayer(markers.get(id));
        markers.delete(id);
      }
    }
  }

  function fitToParishes() {
    if (!map) return;
    const pts = parishes
      .filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number')
      .map((p) => [p.latitude, p.longitude] as [number, number]);
    if (pts.length > 1) {
      map.fitBounds(L.latLngBounds(pts), { padding: [70, 70], maxZoom: 15 });
    } else if (pts.length === 1) {
      map.setView(pts[0], 15);
    } else {
      map.setView(FALLBACK_CENTER, 14);
    }
  }

  function renderUser(loc: { lat: number; lng: number; accuracy: number } | null) {
    if (!map || !loc) return;
    const latlng: [number, number] = [loc.lat, loc.lng];
    if (!userMarker) {
      userMarker = L.marker(latlng, {
        icon: L.divIcon({
          className: '',
          html: '<div class="parish-user-dot"></div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        interactive: false,
        zIndexOffset: 2000,
      }).addTo(map);
      userCircle = L.circle(latlng, {
        radius: Math.min(loc.accuracy || 80, 400),
        color: '#1a73e8',
        weight: 1,
        opacity: 0.25,
        fillColor: '#1a73e8',
        fillOpacity: 0.08,
        interactive: false,
      }).addTo(map);
    } else {
      userMarker.setLatLng(latlng);
      userCircle.setLatLng(latlng).setRadius(Math.min(loc.accuracy || 80, 400));
    }

    // Only recentre on the visitor when they've actually asked to be located,
    // so the parishes stay in view on first open.
    if (pendingLocate) {
      pendingLocate = false;
      locating = false;
      map.flyTo(latlng, 15, { duration: 1.1 });
    }
  }

  function handleLocate() {
    locating = true;
    pendingLocate = true;
    requestLocation(true);
    // If we already have a fix, fly there immediately.
    const loc = $userLocation;
    if (loc && map) {
      pendingLocate = false;
      locating = false;
      map.flyTo([loc.lat, loc.lng], 15, { duration: 1 });
    }
  }

  function addTiles() {
    if (!map || tileLayer) return;
    tileLayer = L.tileLayer(TILE_URL, {
      attribution: ATTRIBUTION,
      maxZoom: 19,
      detectRetina: true,
    }).addTo(map);
    tileLayer.bringToBack();
  }

  // ---- Reactivity (after mount) ----
  $: if (map) renderParishes(); // parishes / selectedId changes
  $: if (map) renderUser($userLocation);

  onMount(() => {
    if (!L) {
      console.error('Leaflet failed to load');
      return;
    }
    map = L.map(container, {
      center: FALLBACK_CENTER,
      zoom: 14,
      zoomControl: false,
      attributionControl: true,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      touchZoom: interactive,
      tap: interactive,
      zoomSnap: 0.5,
    });

    addTiles();
    fitToParishes();
    renderParishes();
    renderUser($userLocation);

    if (autoLocate) requestLocation();

    // Overlays animate in, so the container has no size at first paint.
    setTimeout(() => map && map.invalidateSize(), 60);
    setTimeout(() => map && map.invalidateSize(), 400);
  });

  onDestroy(() => {
    if (map) {
      map.remove();
      map = null;
    }
    markers.clear();
  });

  export function flyToParish(id: string) {
    const p = parishes.find((x) => x.id === id);
    if (map && p && typeof p.latitude === 'number' && typeof p.longitude === 'number') {
      map.flyTo([p.latitude, p.longitude], 16, { duration: 0.9 });
    }
  }

  /** Re-frame the map around the parishes currently plotted. */
  export function fit() {
    fitToParishes();
  }

  /** Programmatically trigger the "locate me" flow (used by host overlays). */
  export function locate() {
    handleLocate();
  }
</script>

<div class="parish-map">
  <div bind:this={container} style="width:100%;height:100%;"></div>
  {#if interactive && showLocateButton}
    <button
      type="button"
      class="parish-map-btn {locating ? 'locating' : ''}"
      style="bottom: 150px; right: 14px;"
      aria-label="Center on my location"
      onclick={handleLocate}
    >
      {#if locating}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="spin">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" stroke-dasharray="40 20" />
        </svg>
      {:else}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      {/if}
    </button>
  {/if}
</div>

<style>
  .spin {
    animation: parishSpin 0.9s linear infinite;
  }
  @keyframes parishSpin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
