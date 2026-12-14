import { useRef, useMemo, useState, useEffect } from 'react';
import {
  cx,
  Chip,
  Group,
  Button,
  Scroller,
  IconButton,
  EmptyState,
  SearchField,
} from '@ex-operato/design-kit';

import type { MapParish } from '../types';

import { PARISHES } from '../data';
import { EmojiTile } from '../components/ui';
import { Glyph, ServiceIcon, type ServiceName } from '../icons';
import { useApp, parishSDK, showParish, hideDetail } from '../state';
import { ParishMap, type ParishMapHandle } from '../components/ParishMap';

// Mass is offered by every parish; Confession / Adoration are matched off the
// parish's tags. Selecting several narrows the list (all must be offered).
const SERVICES: ServiceName[] = ['Mass', 'Confession', 'Adoration'];

function offers(p: MapParish, key: ServiceName): boolean {
  if (key === 'Mass') return true;
  return (p.tags || []).some((t) => t.toLowerCase().includes(key.toLowerCase()));
}

function toMapParish(p: MapParish): MapParish {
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

export default function MapOverlay() {
  const [parishes, setParishes] = useState<MapParish[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<ServiceName[]>([]);
  const located = useApp((s) => !!s.userLocation);
  const map = useRef<ParishMapHandle | null>(null);
  const rows = useRef(new Map<string, HTMLElement>()).current;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parishes.filter((p) => {
      const text =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.about || '').toLowerCase().includes(q) ||
        (p.address || '').toLowerCase().includes(q);
      return text && active.every((k) => offers(p, k));
    });
  }, [parishes, query, active]);

  const hasFilters = query.trim().length > 0 || active.length > 0;

  useEffect(() => {
    let live = true;
    void (async () => {
      const local = Object.values(PARISHES).map(toMapParish);
      let list = local;
      try {
        const res = await parishSDK.list(1, 50, []);
        const withCoords = (res?.data ?? [])
          .map(toMapParish)
          .filter((p) => typeof p.latitude === 'number');
        if (withCoords.length > 0) list = withCoords;
      } catch {
        // Offline or no API: the demo parishes stand in.
      }
      if (!live) return;
      setParishes(list);
      // Default the selection to the home/primary parish if it's on the map.
      const current = useApp.getState().selectedParish;
      setSelectedId(list.find((p) => p.id === current)?.id ?? list[0]?.id ?? null);
    })();
    return () => {
      live = false;
    };
  }, []);

  function pick(id: string) {
    setSelectedId(id);
    map.current?.flyToParish(id);
    requestAnimationFrame(() =>
      rows.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
    );
  }

  function toggleService(key: ServiceName) {
    setActive((a) => (a.includes(key) ? a.filter((k) => k !== key) : [...a, key]));
  }

  function clearFilters() {
    setQuery('');
    setActive([]);
  }

  // If the selection falls out of the filtered set, move it to what's still on
  // the map so the list reflects what the visitor can see.
  useEffect(() => {
    if (selectedId && !filtered.some((p) => p.id === selectedId))
      setSelectedId(filtered[0]?.id ?? null);
  }, [filtered, selectedId]);

  return (
    <div className="of-map">
      <div className="of-map-canvas">
        <ParishMap
          parishes={filtered}
          selectedId={selectedId}
          interactive
          autoLocate
          showLocateButton={false}
          onSelect={pick}
          handle={(h) => (map.current = h)}
        />
      </div>

      <div className="of-map-controls">
        <div className="of-map-search">
          <IconButton label="Back" className="of-glass" onClick={() => hideDetail('map')}>
            {Glyph.back()}
          </IconButton>
          <div className="of-glass of-map-field">
            <SearchField value={query} onInput={setQuery} placeholder="Search parishes" />
          </div>
        </div>
        <Scroller className="of-chips" role="group" label="Services">
          {SERVICES.map((s) => (
            <Chip key={s} pressed={active.includes(s)} onClick={() => toggleService(s)}>
              {ServiceIcon[s]()}
              {s}
            </Chip>
          ))}
        </Scroller>
      </div>

      <div className="of-map-panel">
        {/* Reads as a blue "this is you" locator, solid once there is a fix. */}
        <IconButton
          label="Show my location"
          className={cx('of-glass of-map-locate', located && 'located')}
          onClick={() => map.current?.locate()}
        >
          {Glyph.locate()}
        </IconButton>
        <div className="dk-list-title">
          {filtered.length} {filtered.length === 1 ? 'parish' : 'parishes'}{' '}
          {hasFilters ? 'match' : 'nearby'}
        </div>
        <div className="of-map-list">
          {filtered.length > 0 ? (
            <Group>
              {filtered.map((p) => (
                <div
                  key={p.id}
                  ref={(el) => {
                    if (el) rows.set(p.id, el);
                    else rows.delete(p.id);
                  }}
                  className={cx('dk-cell of-map-row', p.id === selectedId && 'selected')}
                >
                  <button type="button" className="of-map-row-main" onClick={() => pick(p.id)}>
                    <EmojiTile
                      emoji={p.avatar || '⛪'}
                      color={p.gradient || 'var(--of-primary)'}
                      size={44}
                    />
                    <span className="dk-cell-body">
                      <span className="dk-cell-title">{p.name}</span>
                      <span className="dk-cell-detail">
                        {p.distance || 'Nearby'}
                        {p.label ? ' · ' + p.label : ''}
                      </span>
                      <span className="of-services">
                        {SERVICES.filter((s) => offers(p, s)).map((s) => (
                          <span key={s} className="dk-chip">
                            {ServiceIcon[s]()}
                            {s}
                          </span>
                        ))}
                      </span>
                    </span>
                  </button>
                  <Button size="sm" onClick={() => showParish(p.id)}>
                    View
                  </Button>
                </div>
              ))}
            </Group>
          ) : (
            <EmptyState
              art={<span className="of-hero-emoji">🔍</span>}
              title="No parishes match your filters."
              action={
                <Button size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
