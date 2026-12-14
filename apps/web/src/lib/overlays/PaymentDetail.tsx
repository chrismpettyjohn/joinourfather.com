import { Cell, Alert, Badge, ListSection } from '@ex-operato/design-kit';

import { DetailPage, EmojiTile } from '../components/ui';

const BILLING = [
  { emoji: '📅', title: "St. Mary's Monthly", date: 'Jun 8, 2026', amount: '$50.00' },
  { emoji: '🏗️', title: "St. Mary's Building Fund", date: 'Jun 1, 2026', amount: '$100.00' },
  { emoji: '🕊️', title: "St. Joseph's One-time", date: 'May 3, 2026', amount: '$25.00' },
];

export default function PaymentDetail() {
  return (
    <DetailPage id="payment" title="Payment Methods">
      <ListSection title="Saved Card">
        <Cell
          lead={<EmojiTile emoji="💳" soft color="var(--dk-gray)" size={40} />}
          title="Visa ending in 4242"
          detail="Expires 08/27"
          value={<Badge tone="ok">Default</Badge>}
          checked
        />
      </ListSection>

      <ListSection foot="We accept Visa, Mastercard, and American Express">
        <Cell action onClick={() => alert('Card entry coming soon in a future update!')}>
          ➕ Add a payment method
        </Cell>
      </ListSection>

      <Alert tone="info" icon="🔒">
        Your payment information is encrypted and secure. Our Father never stores your full card
        number.
      </Alert>

      <ListSection title="Billing History">
        {BILLING.map((b) => (
          <Cell
            key={b.title}
            lead={<EmojiTile emoji={b.emoji} soft color="var(--dk-gray)" />}
            title={b.title}
            detail={b.date}
            value={
              <span className="of-amount">
                {b.amount}
                <span className="dk-tone-ok">Paid ✓</span>
              </span>
            }
          />
        ))}
      </ListSection>
    </DetailPage>
  );
}
