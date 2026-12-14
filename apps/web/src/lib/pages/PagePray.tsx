import { Cell, Stat, PageHead, StatGrid, ListSection } from '@ex-operato/design-kit';

import { EmojiTile } from '../components/ui';
import {
  showDetail,
  showPrayer,
  useApp,
  showTodaySaint,
  useIsGlobalAdmin,
  usePublishedPrayers,
} from '../state';

export default function PagePray() {
  const publishedPrayers = usePublishedPrayers();
  const prayersLoading = useApp((s) => s.prayersLoading);
  const isGlobalAdmin = useIsGlobalAdmin();
  const quickPrayers = publishedPrayers.slice(0, 4);
  const morePrayers = publishedPrayers.slice(4);

  return (
    <>
      <PageHead title="Pray" sub="Wednesday · 10th Week in Ordinary Time" />

      <ListSection title="Today's Readings">
        <Cell
          lead={<EmojiTile emoji="📖" color="var(--of-accent-gold)" />}
          label="1st Reading"
          title="1 Kings 18:20-39"
          detail="Elijah confronts the prophets of Baal"
          stack
          onClick={() => showDetail('readings')}
        />
        <Cell
          lead={<EmojiTile emoji="✝️" color="var(--of-secondary)" />}
          label="Gospel"
          title="Matthew 5:17-19"
          detail={'"I have come not to abolish but to fulfill"'}
          stack
          onClick={() => showDetail('readings')}
        />
        <Cell action chevron onClick={() => showDetail('readings')}>
          Listen
        </Cell>
      </ListSection>

      <section className="of-section">
        <div className="dk-list-title">Quick Prayers</div>
        {publishedPrayers.length > 0 ? (
          <>
            <StatGrid columns={4} className="of-prayer-grid">
              {quickPrayers.map((prayer) => (
                <Stat
                  key={prayer.slug}
                  icon={<span className="of-emoji">{prayer.icon}</span>}
                  label={prayer.name}
                  sub={prayer.duration}
                  onClick={() => showPrayer(prayer.slug)}
                />
              ))}
            </StatGrid>
          </>
        ) : (
          <>
            <p className="of-empty-line">
              {prayersLoading ? 'Loading prayers…' : 'No prayers published yet.'}
            </p>
          </>
        )}
        {isGlobalAdmin && (
          <>
            <ListSection>
              <Cell action chevron onClick={() => showDetail('prayer-admin')}>
                Manage Prayers
              </Cell>
            </ListSection>
          </>
        )}
      </section>

      <ListSection title="Saint of the Day">
        <Cell
          lead={<EmojiTile emoji="🕯️" color="var(--of-accent-gold)" size={44} />}
          title="St. Onuphrius"
          detail="Hermit · Patron of Hermits"
          chevron
          onClick={showTodaySaint}
        />
      </ListSection>

      <ListSection title="Explore">
        {morePrayers.map((prayer) => (
          <Cell
            key={prayer.slug}
            lead={<EmojiTile emoji={prayer.icon} soft />}
            title={prayer.name}
            value={prayer.duration}
            chevron
            onClick={() => showPrayer(prayer.slug)}
          />
        ))}
        <Cell
          lead={<EmojiTile emoji="⛪" soft />}
          title="History"
          chevron
          onClick={() => showDetail('curious')}
        />
        <Cell
          lead={<EmojiTile emoji="📚" soft />}
          title="Catechism"
          chevron
          onClick={() => showDetail('curious')}
        />
      </ListSection>
    </>
  );
}
