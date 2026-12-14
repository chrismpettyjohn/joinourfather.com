import { useState } from 'react';
import { Cell, Stack, Button, SheetHero, ListSection } from '@ex-operato/design-kit';

import { hideDetail } from '../state';
import { DetailPage, EmojiTile } from '../components/ui';

const STEPS = [
  {
    title: 'Find your parish',
    detail: "Search for your parish in our directory. If it's not listed, you can add it.",
  },
  {
    title: 'Verify your identity',
    detail:
      "We'll verify you're authorized to manage this parish. This usually takes 1–2 business days.",
  },
  {
    title: 'Start managing',
    detail: 'Update Mass times, post announcements, view visitor analytics, and more.',
  },
];

export default function ClaimDetail() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <DetailPage id="claim" title="Claim Your Parish">
      <SheetHero
        art={<EmojiTile emoji="🏛️" size={64} />}
        title="Are you a pastor or parish administrator?"
        sub="Claim your parish page to update schedules, post announcements, and connect with your community."
      />

      <ListSection>
        {STEPS.map((step, i) => (
          <Cell
            key={step.title}
            lead={<EmojiTile emoji={String(i + 1)} size={32} round />}
            title={step.title}
            detail={step.detail}
          />
        ))}
      </ListSection>

      <Stack gap={12}>
        <Button block disabled={submitted} onClick={() => setSubmitted(true)}>
          {submitted ? '✦ Request Submitted ✓' : '✦ Claim a Parish'}
        </Button>
        <Button variant="plain" onClick={() => hideDetail('claim')}>
          Already claimed? Sign in
        </Button>
      </Stack>
    </DetailPage>
  );
}
