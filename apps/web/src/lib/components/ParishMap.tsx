import { cx } from '@ex-operato/design-kit';
import { useRef, useState, useEffect, useLayoutEffect } from 'react';

import type { MapParish } from '../types';

import { Glyph } from '../icons';
import { useApp, requestLocation } from '../state';

// Leaflet is loaded globally from the CDN (<script> in index.html). We avoid
// bundling @types/leaflet and treat the global as `any`.
/* eslint-disable @typescript-eslint/no-explicit-any */
type LeafletMap = any;
type LeafletLayer = any;
const L: any = (window as any).L;
/* eslint-enable @typescript-eslint/no-explicit-any */

type Location = { lat: number; lng: number; accuracy: number };

/** What a host page can ask of the map: the old `bind:this` methods. */
export type ParishMapHandle = {
  flyToParish: (id: string) => void;
  fit: () => void;
  locate: () => void;
};

// South Bend, IN - the demo parishes' neighbourhood, used until we have a
// real location to center on.
const FALLBACK_CENTER: [number, number] = [41.6764, -86.252];

// Key-free OpenStreetMap tiles. They are muted in light mode and inverted in
// dark mode (see `.leaflet-tile-pane` in app.css) for a clean, quiet surface
// without depending on a gated tile provider.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function cssVar(name: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || '#7b2231';
}

/** Resolve a `var(--token)` colour to a concrete one for the marker's inline style. */
function resolveColor(color?: string): string {
  if (!color) return cssVar('--of-primary');
  const match = color.match(/var\((--[a-z0-9-]+)\)/i);
  return match?.[1] ? cssVar(match[1]) : color;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// A bold, high-contrast church marker that sits right on the address. The tip
// of the pin is the anchor point, so it reads as "the church is here".
function makeIcon(p: MapParish, selected: boolean) {
  return L.divIcon({
    className: '',
    html:
      `<div class="parish-pin${selected ? ' selected' : ''}" style="--pin:${resolveColor(p.gradient)}">` +
      '<div class="parish-pin-head">' +
      `<span class="parish-pin-disc"><span class="parish-pin-emoji">${escape(p.avatar || '⛪')}</span></span>` +
      '</div>' +
      '<span class="parish-pin-tip"></span>' +
      '<span class="parish-pin-ground"></span>' +
      '</div>',
    iconSize: [48, 60],
    iconAnchor: [24, 58],
    popupAnchor: [0, -54],
  });
}

export function ParishMap(props: {
  parishes: MapParish[];
  selectedId?: string | null;
  /** When false the map is a static preview - no panning, zooming or control. */
  interactive?: boolean;
  /** Ask the browser for the visitor's location once the map opens. */
  autoLocate?: boolean;
  /** Render the floating "locate me" button. */
  showLocateButton?: boolean;
  onSelect?: (id: string) => void;
  handle?: (h: ParishMapHandle) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [locating, setLocating] = useState(false);
  // Leaflet objects are imperative, so they live on one object that survives renders.
  const m = useRef({
    props,
    map: null as LeafletMap | null,
    tileLayer: null as LeafletLayer | null,
    markers: new Map<string, LeafletLayer>(),
    userMarker: null as LeafletLayer | null,
    userCircle: null as LeafletLayer | null,
    // Set only when the visitor explicitly asks to be located, so we never pan
    // away from the parishes on our own (the demo data lives in South Bend).
    pendingLocate: false,
    // Fit once there are parishes to fit: they may arrive after the map opens.
    fitted: false,
  }).current;
  useLayoutEffect(() => {
    m.props = props;
  });
  const userLocation = useApp((s) => s.userLocation);

  const interactive = props.interactive ?? true;

  function renderParishes(parishes: MapParish[], selectedId: string | null | undefined) {
    if (!m.map) return;
    const seen = new Set<string>();

    for (const p of parishes) {
      if (typeof p.latitude !== 'number' || typeof p.longitude !== 'number') continue;
      seen.add(p.id);
      const selected = p.id === selectedId;
      const latlng: [number, number] = [p.latitude, p.longitude];

      let marker = m.markers.get(p.id);
      if (!marker) {
        marker = L.marker(latlng, {
          icon: makeIcon(p, selected),
          riseOnHover: true,
          keyboard: false,
        }).addTo(m.map);
        marker.on('click', () => m.props.onSelect?.(p.id));
        m.markers.set(p.id, marker);
      } else {
        marker.setLatLng(latlng).setIcon(makeIcon(p, selected));
      }
      marker.setZIndexOffset(selected ? 1000 : 0);
    }

    // Drop markers for parishes no longer present (e.g. filtered out).
    for (const [id, marker] of m.markers) {
      if (!seen.has(id)) {
        m.map.removeLayer(marker);
        m.markers.delete(id);
      }
    }
  }

  function fitToParishes() {
    if (!m.map) return;
    const pts = m.props.parishes
      .filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number')
      .map((p) => [p.latitude, p.longitude] as [number, number]);
    m.fitted = pts.length > 0;
    if (pts.length > 1) {
      m.map.fitBounds(L.latLngBounds(pts), { padding: [70, 70], maxZoom: 15 });
    } else if (pts[0]) {
      m.map.setView(pts[0], 15);
    } else {
      m.map.setView(FALLBACK_CENTER, 14);
    }
  }

  function renderUser(loc: Location | null) {
    if (!m.map || !loc) return;
    const latlng: [number, number] = [loc.lat, loc.lng];
    const radius = Math.min(loc.accuracy || 80, 400);
    if (!m.userMarker) {
      m.userMarker = L.marker(latlng, {
        icon: L.divIcon({
          className: '',
          html: '<div class="parish-user-dot"></div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
        interactive: false,
        zIndexOffset: 2000,
      }).addTo(m.map);
      m.userCircle = L.circle(latlng, {
        radius,
        color: '#1a73e8',
        weight: 1,
        opacity: 0.25,
        fillColor: '#1a73e8',
        fillOpacity: 0.08,
        interactive: false,
      }).addTo(m.map);
    } else {
      m.userMarker.setLatLng(latlng);
      m.userCircle.setLatLng(latlng).setRadius(radius);
    }

    // Only recentre on the visitor when they've actually asked to be located,
    // so the parishes stay in view on first open.
    if (m.pendingLocate) {
      m.pendingLocate = false;
      setLocating(false);
      m.map.flyTo(latlng, 15, { duration: 1.1 });
    }
  }

  function locate() {
    setLocating(true);
    m.pendingLocate = true;
    requestLocation(true);
    // If we already have a fix, fly there immediately.
    const loc = useApp.getState().userLocation;
    if (loc && m.map) {
      m.pendingLocate = false;
      setLocating(false);
      m.map.flyTo([loc.lat, loc.lng], 15, { duration: 1 });
    }
  }

  // Created once; the handle reads the live object, so it never goes stale.
  useEffect(() => {
    if (!L) {
      console.error('Leaflet failed to load');
      return;
    }
    const on = m.props.interactive ?? true;
    m.map = L.map(container.current, {
      center: FALLBACK_CENTER,
      zoom: 14,
      zoomControl: false,
      attributionControl: true,
      dragging: on,
      scrollWheelZoom: on,
      doubleClickZoom: on,
      boxZoom: on,
      keyboard: on,
      touchZoom: on,
      tap: on,
      zoomSnap: 0.5,
    });

    m.tileLayer = L.tileLayer(TILE_URL, {
      attribution: ATTRIBUTION,
      maxZoom: 19,
      detectRetina: true,
    }).addTo(m.map);
    m.tileLayer.bringToBack();

    fitToParishes();
    renderParishes(m.props.parishes, m.props.selectedId);
    renderUser(useApp.getState().userLocation);

    if (m.props.autoLocate ?? true) requestLocation();

    m.props.handle?.({
      flyToParish(id) {
        const p = m.props.parishes.find((x) => x.id === id);
        if (m.map && typeof p?.latitude === 'number' && typeof p.longitude === 'number') {
          m.map.flyTo([p.latitude, p.longitude], 16, { duration: 0.9 });
        }
      },
      fit: fitToParishes,
      locate,
    });

    // Pages slide in, so the container may have no size at first paint.
    const timers = [60, 400].map((ms) => setTimeout(() => m.map?.invalidateSize(), ms));

    return () => {
      timers.forEach(clearTimeout);
      m.map?.remove();
      m.map = null;
      m.tileLayer = null;
      m.userMarker = null;
      m.userCircle = null;
      m.markers.clear();
      m.fitted = false;
    };
    // Mount-only: the helpers read live props through `m`, so re-running this
    // would tear the Leaflet map down and rebuild it on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw markers when the list or the selection changes, and the visitor's
  // dot when their location does. Both no-op until the map exists.
  useEffect(() => {
    renderParishes(props.parishes, props.selectedId);
    const placed = props.parishes.some(
      (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number',
    );
    if (!m.fitted && placed) fitToParishes();
    // The helpers only touch `m`, which is stable; the data is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.parishes, props.selectedId]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => renderUser(userLocation), [userLocation]);

  return (
    <div className="parish-map">
      <div ref={container} className="parish-map-canvas" />
      {interactive && (props.showLocateButton ?? true) && (
        <button
          type="button"
          className={cx('parish-map-btn', locating && 'locating')}
          aria-label="Center on my location"
          onClick={locate}
        >
          {Glyph.locate()}
        </button>
      )}
    </div>
  );
}
