import { useState } from 'react';
import { Cell, Button, StatusDot, ListSection } from '@ex-operato/design-kit';

import { DetailPage } from '../components/ui';
import { navigate, showDetail, showParish } from '../state';

type Notice = { title: string; body: string; when: string; open: () => void };

const TODAY: Notice[] = [
  {
    title: "⛪ St. Mary's",
    body: 'Mass times updated for this Sunday',
    when: '2h ago',
    open: () => showParish('st-marys'),
  },
  {
    title: '✝️ Daily Reminder',
    body: "Confession starts in 1 hour at St. Mary's",
    when: '30 min ago',
    open: () => showParish('st-marys'),
  },
  {
    title: '💝 Giving',
    body: "Your monthly gift of $50 to St. Mary's processed",
    when: 'Today',
    open: () => navigate('give'),
  },
];

const EARLIER: Notice[] = [
  {
    title: '📖 Readings',
    body: "Today's readings are available",
    when: 'Yesterday',
    open: () => showDetail('readings'),
  },
  {
    title: "🛐 St. Joseph's",
    body: 'Adoration schedule change for Friday',
    when: '2 days ago',
    open: () => showParish('st-josephs'),
  },
];

export default function NotificationsDetail() {
  const [allRead, setAllRead] = useState(false);

  const row = (n: Notice, unread: boolean) => (
    <Cell
      key={n.title}
      lead={<StatusDot tone={unread ? 'warn' : 'idle'} label={unread ? 'Unread' : undefined} />}
      title={n.title}
      detail={n.body}
      value={n.when}
      onClick={n.open}
    />
  );

  return (
    <DetailPage
      id="notifications"
      title="Notifications"
      action={
        <Button variant="plain" size="sm" disabled={allRead} onClick={() => setAllRead(true)}>
          {allRead ? 'All read ✓' : 'Mark all read'}
        </Button>
      }
    >
      <ListSection title="Today">{TODAY.map((n) => row(n, !allRead))}</ListSection>
      <ListSection title="Earlier">{EARLIER.map((n) => row(n, false))}</ListSection>
    </DetailPage>
  );
}
