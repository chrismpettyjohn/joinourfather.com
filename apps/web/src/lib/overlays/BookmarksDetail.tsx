import { Cell, ListSection } from '@ex-operato/design-kit';

import { DetailPage, EmojiTile } from '../components/ui';
import { showParish, showPrayer, showTodaySaint, usePublishedPrayers } from '../state';

const pin = <span className="of-pin">📌</span>;

export default function BookmarksDetail() {
  const savedPrayers = usePublishedPrayers().slice(0, 4);

  return (
    <DetailPage id="bookmarks" title="Bookmarks">
      <ListSection
        title={`Prayers · ${savedPrayers.length} saved`}
        foot="Tap 📌 on any prayer, parish, or saint to save it here."
      >
        {savedPrayers.map((prayer) => (
          <Cell
            key={prayer.slug}
            lead={<EmojiTile emoji={prayer.icon} />}
            title={prayer.name}
            detail={[prayer.duration, prayer.subtitle].filter(Boolean).join(' · ')}
            trailing={pin}
            onClick={() => showPrayer(prayer.slug)}
          />
        ))}
      </ListSection>

      <ListSection title="Parishes · 2 saved">
        <Cell
          lead={<EmojiTile emoji="⛪" />}
          title="St. Mary's"
          detail="Home parish · 0.3 mi"
          trailing={pin}
          onClick={() => showParish('st-marys')}
        />
        <Cell
          lead={<EmojiTile emoji="⛪" color="var(--of-secondary)" />}
          title="St. Joseph's"
          detail="1.2 mi"
          trailing={pin}
          onClick={() => showParish('st-josephs')}
        />
      </ListSection>

      <ListSection title="Saints · 1 saved">
        <Cell
          lead={<EmojiTile emoji="🕯️" color="var(--of-accent-gold)" />}
          title="St. Onuphrius"
          detail="Hermit · June 12"
          trailing={pin}
          onClick={showTodaySaint}
        />
      </ListSection>
    </DetailPage>
  );
}
