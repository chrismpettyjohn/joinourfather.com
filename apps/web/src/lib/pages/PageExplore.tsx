import type { ParishWire } from '@ourfather/types';

import { useRef, useMemo, useState, useEffect } from 'react';
import { Cell, Chip, Badge, Scroller, ListSection } from '@ex-operato/design-kit';

import type { MapParish } from '../types';

import { PARISHES } from '../data';
import { EmojiTile } from '../components/ui';
import { ParishMap } from '../components/ParishMap';
import { Glyph, ServiceIcon, type ServiceName } from '../icons';
import { parishSDK, showDetail, showParish, requestLocation } from '../state';

type Filter = { tag: string; label: string; service?: ServiceName; emoji?: string };

const FILTERS: Filter[] = [
  { tag: 'Mass', label: 'Mass', service: 'Mass' },
  { tag: 'Confession', label: 'Confession', service: 'Confession' },
  { tag: 'Adoration', label: 'Adoration', service: 'Adoration' },
  { tag: 'Accessible', label: 'Accessible', emoji: '♿' },
  { tag: "Children's Liturgy", label: 'Cry Room', emoji: '🧒' },
];

// The API returns the same shape as the demo data's parishes; the cast lets the
// demo stand in until the API has parishes of its own.
const LOCAL = Object.values(PARISHES) as unknown as ParishWire[];

function localMatching(tags: string[]): ParishWire[] {
  if (tags.length === 0) return LOCAL;
  return LOCAL.filter((p) =>
    tags.some((t) => p.tags.some((pt) => pt.toLowerCase().includes(t.toLowerCase()))),
  );
}

export default function PageExplore() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [parishes, setParishes] = useState<ParishWire[]>([]);
  const [loading, setLoading] = useState(true);

  // Parishes plotted on the preview map. Falls back to the local demo data when
  // the API has nothing with coordinates yet.
  const mapParishes = useMemo<MapParish[]>(
    () =>
      (parishes.length ? parishes : LOCAL)
        .filter((p) => typeof p.latitude === 'number' && typeof p.longitude === 'number')
        .map((p) => ({
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          gradient: p.gradient,
          latitude: p.latitude,
          longitude: p.longitude,
          distance: p.distance,
        })),
    [parishes],
  );
  // Only the newest request may land, so a slow reply can't overwrite a newer filter.
  const latest = useRef(0);

  async function loadParishes(tags: string[]) {
    const req = ++latest.current;
    setLoading(true);
    let list: ParishWire[];
    try {
      const res = await parishSDK.list(1, 20, tags);
      list = res?.data?.length ? res.data : localMatching(tags);
    } catch (err) {
      console.error('Failed to load parishes', err);
      list = localMatching(tags);
    }
    if (req !== latest.current) return;
    setParishes(list);
    setLoading(false);
  }

  function toggleTag(tag: string) {
    const current = selectedTags;
    const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag];
    setSelectedTags(next);
    void loadParishes(next);
  }

  useEffect(() => {
    void loadParishes([]);
    // Ask once for location so both the preview and full map can center on the
    // visitor as soon as Explore opens.
    requestLocation();
  }, []);

  return (
    <>
      <button
        type="button"
        className="dk-search of-search-btn"
        onClick={() => showDetail('search')}
      >
        {Glyph.search()}
        <span>Search parishes, prayers, saints...</span>
      </button>

      <Scroller className="of-chips" role="group" label="Filter parishes">
        {FILTERS.map((f) => (
          <Chip key={f.tag} pressed={selectedTags.includes(f.tag)} onClick={() => toggleTag(f.tag)}>
            {f.service ? ServiceIcon[f.service]() : f.emoji}
            {f.label}
          </Chip>
        ))}
        <Chip onClick={() => showDetail('curious')}>❓ Curious?</Chip>
      </Scroller>

      <div className="of-map-preview">
        <ParishMap parishes={mapParishes} interactive={false} autoLocate showLocateButton={false} />
        <button
          type="button"
          className="of-map-preview-hit"
          aria-label="Open the full map"
          onClick={() => showDetail('map')}
        >
          <span className="dk-btn sm of-map-pill">
            {Glyph.map()}
            Open map
          </span>
        </button>
      </div>

      <ListSection title="Parishes">
        {loading ? (
          <Cell detail="Loading parishes..." />
        ) : parishes.length === 0 ? (
          <Cell detail="No parishes match these filters." />
        ) : (
          parishes.map((parish) => (
            <Cell
              key={parish.id}
              lead={
                <EmojiTile
                  emoji={parish.avatar || '⛪'}
                  color={parish.gradient || 'var(--of-primary)'}
                  size={40}
                />
              }
              title={
                <span className="of-title-row">
                  <span className="of-ellipsis">{parish.name}</span>
                  {(parish.label === 'Home parish' || parish.label === 'Following') && (
                    <>
                      <Badge tone="info">{parish.label}</Badge>
                    </>
                  )}
                </span>
              }
              detail={
                <span className="of-ellipsis">
                  {parish.distance || '0.3 mi'} · {parish.about || ''}
                </span>
              }
              chevron
              onClick={() => showParish(parish.id)}
            />
          ))
        )}
        <Cell action onClick={() => showDetail('search')}>
          See all parishes
        </Cell>
      </ListSection>

      <ListSection>
        <Cell
          lead={<EmojiTile emoji="✨" color="var(--of-accent-gold)" />}
          title="Curious about Catholicism?"
          detail="Take a gentle, no-pressure tour"
          chevron
          onClick={() => showDetail('curious')}
        />
        <Cell
          lead={<EmojiTile emoji="🕊️" color="var(--of-success)" />}
          title="Explore becoming Catholic"
          detail="2 parishes near you offer RCIA"
          chevron
          onClick={() => showDetail('curious')}
        />
      </ListSection>
    </>
  );
}
