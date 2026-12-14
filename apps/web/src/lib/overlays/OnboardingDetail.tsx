import { useState } from 'react';
import { Cell, Stack, Button, SheetHero, SearchField, ListSection } from '@ex-operato/design-kit';

import { DetailPage, EmojiTile } from '../components/ui';
import { navigate, hideDetail, showDetail, selectParish } from '../state';

const NEARBY = [
  {
    id: 'st-marys',
    name: "St. Mary's Catholic Church",
    detail: '0.3 mi · Downtown',
    color: 'var(--of-primary)',
  },
  {
    id: 'st-josephs',
    name: "St. Joseph's Chapel",
    detail: '1.2 mi · East side',
    color: 'var(--of-secondary)',
  },
  {
    id: 'cathedral',
    name: 'Cathedral of St. Patrick',
    detail: '2.1 mi · Midtown',
    color: 'var(--of-success)',
  },
];

export default function OnboardingDetail() {
  const [chosen, setChosen] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const shown = NEARBY.filter((p) => !q || p.name.toLowerCase().includes(q));

  function finish() {
    if (chosen !== null) selectParish(chosen);
    hideDetail('onboarding');
    navigate('home');
  }

  return (
    <DetailPage id="onboarding" title="Choose Home Parish">
      <SheetHero
        art={<span className="of-hero-emoji">⛪</span>}
        title={<span className="of-display">Welcome to Our Father</span>}
        sub="Which parish do you call home?"
      />

      <SearchField value={query} onInput={setQuery} placeholder="Search for your parish..." />

      <ListSection title="Nearby Parishes">
        {shown.map((parish) => (
          <Cell
            key={parish.id}
            lead={<EmojiTile emoji="⛪" color={parish.color} size={40} />}
            title={parish.name}
            detail={parish.detail}
            checked={chosen === parish.id}
            aria-pressed={chosen === parish.id ? 'true' : 'false'}
            onClick={() => setChosen(parish.id)}
          />
        ))}
      </ListSection>

      <Stack gap={12}>
        <Button variant="plain" onClick={() => showDetail('claim')}>
          Can't find your parish?
        </Button>
        <Button block onClick={finish}>
          Continue to Our Father
        </Button>
      </Stack>
    </DetailPage>
  );
}
