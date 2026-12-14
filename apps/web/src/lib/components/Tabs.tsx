import type { ReactNode } from 'react';
import type { FeatureFlagName } from '@ourfather/types';

import type { PageId } from '../types';

import { Glyph } from '../icons';
import { useApp, navigate, showDetail, useIsGuest } from '../state';

type Tab = {
  id: PageId;
  label: string;
  icon: () => ReactNode;
  flag?: FeatureFlagName;
  /** Removed from the tabs for unauthenticated visitors. */
  guestHidden?: boolean;
};

const TABS: Tab[] = [
  { id: 'home', label: 'Home', icon: Glyph.home, guestHidden: true },
  { id: 'explore', label: 'Explore', icon: Glyph.compass, flag: 'enable-explore' },
  { id: 'pray', label: 'Pray', icon: Glyph.book, flag: 'enable-pray' },
  { id: 'give', label: 'Give', icon: Glyph.heart, flag: 'enable-give', guestHidden: true },
  { id: 'settings', label: 'You', icon: Glyph.user, guestHidden: true },
];

/**
 * The app's sections. One list, laid out by CSS as a bottom tab bar on a phone
 * and as links in the navigation bar on a wide screen.
 */
export function Tabs(props: { placement: 'top' | 'bottom' }) {
  const flags = useApp((s) => s.featureFlags);
  const currentPage = useApp((s) => s.currentPage);
  const isGuest = useIsGuest();
  const visible = (tab: Tab) => (!tab.flag || flags[tab.flag]) && !(tab.guestHidden && isGuest);
  return (
    <nav className={`of-tabs of-tabs-${props.placement}`} aria-label="Sections">
      {TABS.filter(visible).map((tab) => (
        <button
          key={tab.id}
          type="button"
          className="of-tab"
          aria-current={currentPage === tab.id ? 'page' : undefined}
          onClick={() => navigate(tab.id)}
        >
          {tab.icon()}
          <span>{tab.label}</span>
        </button>
      ))}
      {/* Guests get a Sign In entry in place of the You tab. */}
      {isGuest && (
        <button type="button" className="of-tab" onClick={() => showDetail('auth')}>
          {Glyph.key()}
          <span>Sign In</span>
        </button>
      )}
    </nav>
  );
}
