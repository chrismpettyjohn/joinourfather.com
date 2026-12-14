import { useState } from 'react';
import { Cell, Toggle, ListSection } from '@ex-operato/design-kit';

import { DetailPage, EmojiTile } from '../components/ui';

function ToggleRow(props: {
  emoji: string;
  label: string;
  on: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <Cell
      lead={<EmojiTile emoji={props.emoji} soft color="var(--dk-gray)" />}
      title={props.label}
      trailing={<Toggle checked={props.on} onChange={props.set} label={props.label} />}
    />
  );
}

export default function SettingsNotificationsDetail() {
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(false);
  const [mass, setMass] = useState(true);
  const [adoration, setAdoration] = useState(true);

  return (
    <DetailPage id="settings-notifications" title="Notifications" backLabel="Settings">
      <ListSection
        title="Allow Notifications"
        foot="Get schedule changes and announcements from the parishes you follow."
      >
        <ToggleRow emoji="🔔" label="Push Notifications" on={push} set={setPush} />
        <ToggleRow emoji="📧" label="Email Notifications" on={email} set={setEmail} />
      </ListSection>

      <ListSection title="Reminders" foot="Reminders are based on your home parish's schedule.">
        <ToggleRow emoji="⛪" label="Mass Reminders" on={mass} set={setMass} />
        <ToggleRow emoji="🛐" label="Adoration Reminders" on={adoration} set={setAdoration} />
        <Cell
          lead={<EmojiTile emoji="🕐" soft color="var(--dk-gray)" />}
          title="Reminder Time"
          value="7:00 AM"
          chevron
          onClick={() => undefined}
        />
      </ListSection>
    </DetailPage>
  );
}
