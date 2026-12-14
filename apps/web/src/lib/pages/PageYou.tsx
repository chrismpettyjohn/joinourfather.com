import { Cell, Badge, Avatar, PageHead, ListSection } from '@ex-operato/design-kit';

import { EmojiTile } from '../components/ui';
import { useApp, logoutUser, showDetail, showParish, type ThemeName } from '../state';

const THEME_LABELS: Record<ThemeName, string> = {
  light: 'Light',
  dark: 'Dark',
  royal: 'Royal',
};

/** A settings row: an emoji in a quiet tile, a label, and where it goes. */
function Row(props: { emoji: string; title: string; value?: string; to: string }) {
  return (
    <Cell
      lead={<EmojiTile emoji={props.emoji} soft color="var(--dk-gray)" />}
      title={props.title}
      value={props.value}
      chevron
      onClick={() => showDetail(props.to)}
    />
  );
}

export default function PageYou() {
  const theme = useApp((s) => s.theme);
  const currentUser = useApp((s) => s.currentUser);
  return (
    <>
      <PageHead
        lead={<Avatar name={currentUser?.name || 'Guest'} size={56} />}
        title={currentUser?.name || 'Guest'}
        sub={currentUser?.email || 'Sign in to save your progress'}
      />

      <ListSection title="My Parishes">
        <Cell
          lead={<EmojiTile emoji="⛪" size={40} />}
          title={
            <span className="of-title-row">
              St. Mary's <Badge tone="info">Home</Badge>
            </span>
          }
          detail="0.3 mi · Following"
          checked
          onClick={() => showParish('st-marys')}
        />
        <Cell
          lead={<EmojiTile emoji="✦" color="var(--of-accent-gold)" size={40} />}
          title="Follow more parishes"
          detail="Upgrade to Premium for unlimited follows"
          trailing={<span className="dk-btn sm">Upgrade</span>}
          onClick={() => showDetail('premium')}
        />
      </ListSection>

      <ListSection title="Settings">
        <Row emoji="🔔" title="Notifications" to="settings-notifications" />
        <Row emoji="🎨" title="Theme" value={THEME_LABELS[theme]} to="settings-theme" />
        <Row emoji="🌍" title="Language" value="English" to="settings-language" />
        <Row emoji="🔖" title="Bookmarks" value="7 saved" to="bookmarks" />
        <Row emoji="💳" title="Payment Methods" to="payment" />
        <Row emoji="🏠" title="Change Home Parish" to="onboarding" />
        <Row emoji="🏛️" title="Claim a Parish" to="claim" />
        <Row emoji="📥" title="Offline Content" value="Premium" to="premium" />
        <Row emoji="✦" title="Upgrade to Premium" to="premium" />
        <Row emoji="ℹ️" title="About" to="settings-about" />
      </ListSection>

      <ListSection>
        {currentUser ? (
          <Cell danger onClick={() => void logoutUser()}>
            Sign Out
          </Cell>
        ) : (
          <Cell action onClick={() => showDetail('auth')}>
            Sign In / Create Account
          </Cell>
        )}
      </ListSection>

      <p className="of-footnote">Our Father v1.0</p>
    </>
  );
}
