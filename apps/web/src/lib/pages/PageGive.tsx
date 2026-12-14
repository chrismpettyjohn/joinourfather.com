import { useState, useEffect } from 'react';
import {
  Cell,
  Stat,
  Alert,
  Button,
  Stack,
  StatGrid,
  Segmented,
  IconButton,
  ListSection,
} from '@ex-operato/design-kit';

import { Glyph } from '../icons';
import { EmojiTile } from '../components/ui';
import {
  showDetail,
  selectAmount,
  handleGiveClick,
  selectGiveParish,
  useApp,
  handleStripeOnboard,
} from '../state';

const PARISH_NAMES: Record<string, string> = {
  'st-marys': "St. Mary's Catholic Church",
  'st-josephs': "St. Joseph's Chapel",
  cathedral: 'Cathedral of St. Patrick',
};

const GIVE_PARISHES = [
  { value: 'st-marys', label: "St. Mary's", detail: 'Home · $50/mo' },
  { value: 'st-josephs', label: "St. Joseph's", detail: 'Adoration · $25/mo' },
  { value: 'cathedral', label: 'Cathedral', detail: 'No recurring gift' },
] as const;

const AMOUNTS = [
  { value: '50', label: '$50' },
  { value: '25', label: '$25' },
  { value: '100', label: '$100' },
  { value: '0', label: 'Other' },
] as const;

const RECENT = [
  { title: "St. Mary's · Monthly", date: 'Jun 8', amount: '-$50', icon: '✝️' },
  { title: "St. Mary's · Building Fund", date: 'Jun 1', amount: '-$100', icon: '✝️' },
  { title: "St. Joseph's · One-time", date: 'May 3', amount: '-$25', icon: '⛪' },
];

type Status = 'success' | 'onboard_success' | 'onboard_refresh' | 'cancel';

const STATUS: Record<
  Status,
  { tone: 'ok' | 'info' | 'warn' | 'bad'; icon: string; title: string }
> = {
  success: { tone: 'ok', icon: '✦', title: 'Donation Successful!' },
  onboard_success: { tone: 'info', icon: '⛪', title: 'Stripe Connected!' },
  onboard_refresh: { tone: 'warn', icon: '⚠️', title: 'Onboarding Interrupted' },
  cancel: { tone: 'bad', icon: '✕', title: 'Donation Cancelled' },
};

const isStatus = (s: string | null): s is Status => !!s && s in STATUS;

export default function PageGive() {
  // Stripe redirects back here with the outcome in the query string.
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const [status, setStatus] = useState<Status | null>(() => {
    const s = params.get('status');
    return isStatus(s) ? s : null;
  });
  const successAmount = params.get('amount');
  const successParishId = params.get('parishId');
  const selectedGiveAmount = useApp((s) => s.selectedGiveAmount);
  const selectedGiveParish = useApp((s) => s.selectedGiveParish);

  useEffect(() => {
    // Clean the parameters so they don't persist on refresh.
    if (params.get('status'))
      window.history.replaceState({}, document.title, window.location.pathname);
  }, [params]);

  const message = (s: Status) => {
    switch (s) {
      case 'success': {
        const amount = successAmount;
        const parish = PARISH_NAMES[successParishId || ''] || 'your parish';
        return `Thank you for your generous gift of $${amount ? parseInt(amount) / 100 : '50.00'} to ${parish}.`;
      }
      case 'onboard_success':
        return 'Your parish Stripe Express account is connected. You can now accept split-payments directly!';
      case 'onboard_refresh':
        return 'Stripe setup was refreshed. Please try connecting your account again.';
      case 'cancel':
        return 'The checkout process was cancelled. No charges were made.';
    }
  };

  const parishDetail = GIVE_PARISHES.find((p) => p.value === selectedGiveParish)?.detail ?? '';

  return (
    <>
      {status && (
        <Alert tone={STATUS[status].tone} icon={STATUS[status].icon} className="of-status">
          <strong>{STATUS[status].title}</strong>
          <span>{message(status)}</span>
          <IconButton label="Dismiss" className="of-status-close" onClick={() => setStatus(null)}>
            {Glyph.close()}
          </IconButton>
        </Alert>
      )}

      <StatGrid columns={1} className="of-give-hero">
        <Stat
          icon={<span className="of-emoji">✦</span>}
          value="$1,847"
          label="Your Giving"
          sub="2 parishes · ↑ 12% from 2025"
          color="var(--of-accent-gold)"
        />
      </StatGrid>

      <ListSection title="Give to" foot="Direct Stripe donation · 5% platform fee">
        <div className="dk-cell">
          <Segmented
            className="of-grow"
            label="Parish"
            value={selectedGiveParish}
            options={GIVE_PARISHES.map((p) => ({ value: p.value, label: p.label }))}
            onChange={selectGiveParish}
          />
        </div>
        <Cell
          lead={<EmojiTile emoji="⛪" size={36} round />}
          title={PARISH_NAMES[selectedGiveParish] || 'Selected Parish'}
          detail={parishDetail}
        />
        <div className="dk-cell">
          <Segmented
            className="of-grow"
            label="Amount"
            value={String(selectedGiveAmount)}
            options={AMOUNTS}
            onChange={(v) => selectAmount(Number(v))}
          />
        </div>
      </ListSection>

      <Stack gap={12} className="of-actions">
        <Button block onClick={() => void handleGiveClick()}>
          ✦ Give {selectedGiveAmount > 0 ? '$' + selectedGiveAmount : 'Custom Amount'} Now
        </Button>
      </Stack>

      <ListSection foot="Are you a parish admin? Link your parish Stripe account to receive funds.">
        <Cell action onClick={() => void handleStripeOnboard()}>
          ⛪ Connect Stripe Account
        </Cell>
      </ListSection>

      <ListSection title="Recent Giving">
        {RECENT.map((gift) => (
          <Cell
            key={gift.title}
            lead={<EmojiTile emoji={gift.icon} color="var(--of-accent-gold)" soft />}
            title={gift.title}
            detail={gift.date}
            value={<span className="dk-tone-ok">{gift.amount}</span>}
          />
        ))}
        <Cell action chevron onClick={() => showDetail('payment')}>
          History
        </Cell>
      </ListSection>

      <Button
        variant="secondary"
        block
        onClick={() => alert('Tax receipt sent to your email address')}
      >
        📄 Download Tax Receipt
      </Button>
    </>
  );
}
