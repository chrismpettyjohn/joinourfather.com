import { useState } from 'react';
import { Cell, Chips, Button, SheetHero, ListSection } from '@ex-operato/design-kit';

import { useApp, showTodaySaint } from '../state';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';

const MORE_SAINTS = [
  { name: 'St. Anthony', detail: 'Desert Father', emoji: '🏜️', color: 'var(--of-primary)' },
  { name: 'St. Francis', detail: 'Patron of Animals', emoji: '🦜', color: 'var(--of-success)' },
  { name: 'St. Benedict', detail: 'Patron of Monks', emoji: '📖', color: 'var(--of-accent-blue)' },
];

type Praying = 'idle' | 'praying' | 'done';

export default function SaintDetail() {
  const [praying, setPraying] = useState<Praying>('idle');

  const selectedSaint = useApp((s) => s.selectedSaint);
  const name = selectedSaint?.name ?? 'St. Onuphrius';
  const patronage = selectedSaint?.patronage ?? ['🏔️ Hermits', '🧶 Weavers'];

  function pray() {
    if (praying !== 'idle') return;
    setPraying('praying');
    setTimeout(() => setPraying('done'), 2000);
  }

  return (
    <DetailPage id="saint" title={name}>
      <SheetHero
        art={
          <EmojiTile
            emoji={selectedSaint?.avatar ?? '🕯️'}
            color="var(--of-accent-gold)"
            size={72}
            round
          />
        }
        title={<span className="of-display">{name}</span>}
        sub={patronage.length > 0 ? patronage.join(' · ') : 'Hermit · Patron of Hermits'}
      />

      <ListSection title="Biography">
        <TextCell>
          {selectedSaint?.biography ??
            'St. Onuphrius was a 4th-century hermit who lived in the Egyptian desert for 70 years. He is the patron saint of hermits and is remembered for his extreme asceticism and deep prayer life.'}
        </TextCell>
      </ListSection>

      <ListSection>
        <Cell
          lead={<EmojiTile emoji="📅" color="var(--of-accent-gold)" />}
          label="Feast Day"
          value={selectedSaint?.feastDate ?? 'June 12'}
        />
        <div className="dk-cell">
          <Chips items={patronage} />
        </div>
      </ListSection>

      <ListSection title="Prayer">
        <TextCell className="of-quote">
          "
          {selectedSaint?.prayer ??
            'O St. Onuphrius, you who abandoned all worldly pursuits to seek God alone in the wilderness, pray for us that we may find time for silence and prayer in our busy lives. Amen.'}
          "
        </TextCell>
      </ListSection>
      <Button block disabled={praying === 'praying'} onClick={pray}>
        {praying === 'idle'
          ? '🙏 Pray This'
          : praying === 'praying'
            ? '🙏 Praying...'
            : '🙏 Amen ✓'}
      </Button>

      <ListSection title="More Saints">
        {MORE_SAINTS.map((saint) => (
          <Cell
            key={saint.name}
            lead={<EmojiTile emoji={saint.emoji} color={saint.color} />}
            title={saint.name}
            detail={saint.detail}
            chevron
            onClick={showTodaySaint}
          />
        ))}
      </ListSection>
    </DetailPage>
  );
}
