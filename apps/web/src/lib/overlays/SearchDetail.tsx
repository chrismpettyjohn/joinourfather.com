import { useState } from 'react';
import { Cell, Chip, Scroller, SearchField, ListSection } from '@ex-operato/design-kit';

import { PARISHES } from '../data';
import { DetailPage, EmojiTile } from '../components/ui';
import { useApp, showParish, showPrayer, showTodaySaint, usePublishedPrayers } from '../state';

const FILTERS = ['All', 'Parishes', 'Prayers', 'Saints'] as const;
type Filter = (typeof FILTERS)[number];

const matches = (q: string, ...fields: (string | undefined)[]) =>
  !q || fields.some((f) => f?.toLowerCase().includes(q));

export default function SearchDetail() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const todaySaint = useApp((s) => s.todaySaint);
  const published = usePublishedPrayers();

  const q = query.trim().toLowerCase();
  const shows = (f: Filter) => filter === 'All' || filter === f;

  const parishes = Object.values(PARISHES).filter((p) => matches(q, p.name, p.about, ...p.tags));
  const prayers = published.filter((p) => matches(q, p.name, p.subtitle, p.category));
  const saints =
    todaySaint && matches(q, todaySaint.name, ...todaySaint.patronage) ? [todaySaint] : [];

  const nothing =
    (!shows('Parishes') || parishes.length === 0) &&
    (!shows('Prayers') || prayers.length === 0) &&
    (!shows('Saints') || saints.length === 0);

  return (
    <DetailPage id="search" title="Search">
      <SearchField
        value={query}
        onInput={setQuery}
        placeholder="Search parishes, prayers, saints..."
      />

      <Scroller className="of-chips" role="group" label="Search in">
        {FILTERS.map((f) => (
          <Chip key={f} pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </Scroller>

      {shows('Parishes') && parishes.length > 0 && (
        <ListSection title="Parishes">
          {parishes.map((p) => (
            <Cell
              key={p.id}
              lead={<EmojiTile emoji={p.avatar} color={p.gradient} size={40} />}
              title={p.name}
              detail={p.about}
              value={p.distance}
              chevron
              onClick={() => showParish(p.id)}
            />
          ))}
        </ListSection>
      )}

      {shows('Prayers') && prayers.length > 0 && (
        <ListSection title="Prayers">
          {prayers.map((p) => (
            <Cell
              key={p.slug}
              lead={<EmojiTile emoji={p.icon} />}
              title={p.name}
              detail={[p.subtitle, p.duration].filter(Boolean).join(' · ')}
              chevron
              onClick={() => showPrayer(p.slug)}
            />
          ))}
        </ListSection>
      )}

      {shows('Saints') && saints.length > 0 && (
        <ListSection title="Saints">
          {saints.map((s) => (
            <Cell
              key={s.name}
              lead={<EmojiTile emoji={s.avatar} color="var(--of-accent-gold)" />}
              title={s.name}
              detail={s.feastDate}
              chevron
              onClick={showTodaySaint}
            />
          ))}
        </ListSection>
      )}

      <p className="of-footnote">{nothing ? 'No results' : 'No more results'}</p>
    </DetailPage>
  );
}
