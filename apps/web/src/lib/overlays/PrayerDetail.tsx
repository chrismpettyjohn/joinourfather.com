import type { PrayerWire } from '@ourfather/types';

import { useState } from 'react';
import {
  Cell,
  Alert,
  Prose,
  Stack,
  Button,
  SheetHero,
  EmptyState,
  ListSection,
} from '@ex-operato/design-kit';

import { renderMarkdown } from '../markdown';
import { DetailPage, EmojiTile } from '../components/ui';
import { useApp, showPrayer, useSelectedPrayer } from '../state';

type Praying = 'idle' | 'praying' | 'done';

const meta = (p: { subtitle: string; duration: string }) =>
  [p.subtitle, p.duration].filter(Boolean).join(' · ');

export default function PrayerDetail() {
  const prayer = useSelectedPrayer();
  const prayersLoading = useApp((s) => s.prayersLoading);

  return (
    <DetailPage id="prayer" title={prayer?.name ?? 'Prayer'}>
      {prayer ? (
        <PrayerBody key={prayer.slug} prayer={prayer} />
      ) : prayersLoading ? (
        <p className="of-footnote">Loading prayer…</p>
      ) : (
        <EmptyState art={<span className="of-hero-emoji">🙏</span>} title="Prayer not found." />
      )}
    </DetailPage>
  );
}

function PrayerBody({ prayer }: { prayer: PrayerWire }) {
  const [praying, setPraying] = useState<Praying>('idle');
  const [saved, setSaved] = useState(false);
  const prayers = useApp((s) => s.prayers);

  const related = prayers.filter((p) => p.isPublished && p.slug !== prayer.slug).slice(0, 3);

  function pray() {
    if (praying !== 'idle') return;
    setPraying('praying');
    setTimeout(() => setPraying('done'), 2000);
  }

  return (
    <>
      <SheetHero
        art={<span className="of-hero-emoji">{prayer.icon}</span>}
        title={<span className="of-display">{prayer.name}</span>}
        sub={meta(prayer)}
      />

      {!prayer.isPublished && (
        <Alert tone="warn" icon="📝">
          This prayer is a draft — only global admins can see it.
        </Alert>
      )}

      <div className="dk-group of-prayer">
        <Prose html={renderMarkdown(prayer.body)} />
      </div>

      <Stack gap={10}>
        <Button block disabled={praying === 'praying'} onClick={pray}>
          {praying === 'idle'
            ? '🙏 Pray with me'
            : praying === 'praying'
              ? '🙏 Praying...'
              : '🙏 Amen ✓'}
        </Button>
        <Button variant="secondary" block disabled={saved} onClick={() => setSaved(true)}>
          {saved ? '🔖 Saved ✓' : '🔖 Save Prayer'}
        </Button>
      </Stack>

      {related.length > 0 && (
        <ListSection title="Related Prayers">
          {related.map((p) => (
            <Cell
              key={p.slug}
              lead={<EmojiTile emoji={p.icon} color="var(--of-accent-gold)" />}
              title={p.name}
              detail={meta(p)}
              chevron
              onClick={() => showPrayer(p.slug)}
            />
          ))}
        </ListSection>
      )}
    </>
  );
}
