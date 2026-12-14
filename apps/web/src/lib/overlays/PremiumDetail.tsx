import {
  Cell,
  Stack,
  Button,
  Accordion,
  SheetHero,
  ListSection,
  AccordionGroup,
} from '@ex-operato/design-kit';

import { hideDetail } from '../state';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';

const FEATURES = [
  { emoji: '✦', title: 'Follow unlimited parishes', detail: 'Free users: 1 parish' },
  { emoji: '📥', title: 'Offline prayers & readings' },
  { emoji: '🔔', title: 'Priority notifications for schedule changes' },
  { emoji: '📊', title: 'Year-end giving statement' },
  { emoji: '🌍', title: 'Spanish language support' },
  { emoji: '🛐', title: 'Adoration tracker & reminders' },
];

const QUOTES = [
  {
    text: '"I follow 3 parishes daily. Premium is worth it for the schedule alone."',
    by: 'Maria R.',
  },
  { text: '"The adoration reminders changed my prayer life."', by: 'James T.' },
];

const FAQ = [
  { q: 'Can I cancel anytime?', a: 'Yes, cancel anytime in Settings. No questions asked.' },
  {
    q: 'What about my free parish?',
    a: 'Your home parish is always free. Premium unlocks unlimited follows.',
  },
];

export default function PremiumDetail() {
  const close = () => hideDetail('premium');
  return (
    <DetailPage id="premium" title="Our Father Premium">
      <SheetHero
        art={<EmojiTile emoji="✦" color="var(--of-accent-gold)" size={64} round />}
        title="Our Father Premium"
        sub="$3.99/month"
      />

      <ListSection>
        {FEATURES.map((f) => (
          <Cell
            key={f.title}
            lead={<EmojiTile emoji={f.emoji} color="var(--of-accent-gold)" soft />}
            title={f.title}
            detail={f.detail}
          />
        ))}
      </ListSection>

      <Button block onClick={close}>
        ✦ Start 7-Day Free Trial
      </Button>

      <ListSection title="What people are saying">
        {QUOTES.map((quote) => (
          <TextCell key={quote.by} className="of-quote">
            {quote.text}
            <span className="dk-meta"> — {quote.by}</span>
          </TextCell>
        ))}
      </ListSection>

      <ListSection title="FAQ">
        <AccordionGroup>
          {FAQ.map((item) => (
            <Accordion key={item.q} label={item.q}>
              <TextCell>{item.a}</TextCell>
            </Accordion>
          ))}
        </AccordionGroup>
      </ListSection>

      <Stack gap={0}>
        <Button variant="plain" onClick={close}>
          Maybe Later
        </Button>
      </Stack>
    </DetailPage>
  );
}
