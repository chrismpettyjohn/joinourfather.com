import { useEffect, type ComponentType } from 'react';
import { Brand, Navbar, Container, applyTheme } from '@ex-operato/design-kit';

import type { PageId } from './lib/types';

import { PROFILES } from './lib/data';
import PageYou from './lib/pages/PageYou';
import SignIn from './lib/overlays/SignIn';
import PageGive from './lib/pages/PageGive';
import PageHome from './lib/pages/PageHome';
import PagePray from './lib/pages/PagePray';
import { Tabs } from './lib/components/Tabs';
import LikedBy from './lib/overlays/LikedBy';
import { NotFound } from './lib/components/ui';
import PageExplore from './lib/pages/PageExplore';
import GiveConfirm from './lib/modals/GiveConfirm';
import MapOverlay from './lib/overlays/MapOverlay';
import PostDetail from './lib/overlays/PostDetail';
import ParishPicker from './lib/modals/ParishPicker';
import ClaimDetail from './lib/overlays/ClaimDetail';
import SaintDetail from './lib/overlays/SaintDetail';
import SearchDetail from './lib/overlays/SearchDetail';
import ParishDetail from './lib/overlays/ParishDetail';
import PrayerDetail from './lib/overlays/PrayerDetail';
import CuriousDetail from './lib/overlays/CuriousDetail';
import PaymentDetail from './lib/overlays/PaymentDetail';
import PremiumDetail from './lib/overlays/PremiumDetail';
import ProfileDetail from './lib/overlays/ProfileDetail';
import ParishWebsite from './lib/overlays/ParishWebsite';
import ReadingsDetail from './lib/overlays/ReadingsDetail';
import BookmarksDetail from './lib/overlays/BookmarksDetail';
import OnboardingDetail from './lib/overlays/OnboardingDetail';
import PrayerAdminDetail from './lib/overlays/PrayerAdminDetail';
import SettingsAboutDetail from './lib/overlays/SettingsAboutDetail';
import NotificationsDetail from './lib/overlays/NotificationsDetail';
import SettingsThemeDetail from './lib/overlays/SettingsThemeDetail';
import { useApp, initApp, parseUrl, selectIsGuest } from './lib/state';
import SettingsLanguageDetail from './lib/overlays/SettingsLanguageDetail';
import SettingsNotificationsDetail from './lib/overlays/SettingsNotificationsDetail';

/** Sub-pages by the id `showDetail` opens them with. Profiles are matched below. */
const DETAILS: Record<string, ComponentType> = {
  auth: SignIn,
  bookmarks: BookmarksDetail,
  claim: ClaimDetail,
  curious: CuriousDetail,
  map: MapOverlay,
  notifications: NotificationsDetail,
  onboarding: OnboardingDetail,
  parish: ParishDetail,
  payment: PaymentDetail,
  premium: PremiumDetail,
  prayer: PrayerDetail,
  'prayer-admin': PrayerAdminDetail,
  readings: ReadingsDetail,
  saint: SaintDetail,
  search: SearchDetail,
  'settings-about': SettingsAboutDetail,
  'settings-language': SettingsLanguageDetail,
  'settings-notifications': SettingsNotificationsDetail,
  'settings-theme': SettingsThemeDetail,
};

const POST_DETAILS: Record<string, ComponentType> = {
  'liked-by': LikedBy,
  'post-view': PostDetail,
};

function Detail(props: { id: string }) {
  const posts = useApp((s) => s.featureFlags['enable-posts']);
  const id = props.id;
  if (id in PROFILES) return <ProfileDetail />;
  const Page = DETAILS[id] ?? (posts ? POST_DETAILS[id] : undefined);
  return Page ? <Page /> : <NotFound id={id} />;
}

/** The tab page for the current section. Home is hidden for guests, who default to Explore. */
function TabPage() {
  switch (useApp(tabPage)) {
    case 'home':
      return <PageHome />;
    case 'explore':
      return <PageExplore />;
    case 'pray':
      return <PagePray />;
    case 'give':
      return <PageGive />;
    case 'settings':
      return <PageYou />;
  }
}

function tabPage(s: ReturnType<typeof useApp.getState>): PageId {
  const flags = s.featureFlags;
  const guest = selectIsGuest(s);
  switch (s.currentPage) {
    case 'home':
      if (!guest) return 'home';
      break;
    case 'explore':
      if (flags['enable-explore']) return 'explore';
      break;
    case 'pray':
      if (flags['enable-pray']) return 'pray';
      break;
    case 'give':
      if (flags['enable-give']) return 'give';
      break;
    case 'settings':
      if (!guest) return 'settings';
      break;
  }
  return guest ? 'explore' : 'home';
}

function Splash() {
  return (
    <div className="of-splash">
      <div className="of-splash-logo">⛪</div>
      <div className="of-splash-title">Our Father</div>
      <div className="of-spinner" role="status" aria-label="Loading" />
    </div>
  );
}

function TabShell() {
  return (
    <>
      <Navbar
        tone="blur"
        brand={
          <Brand name="Our Father" mark={<span className="of-brand-mark">⛪</span>} nameAs="span" />
        }
      >
        <Tabs placement="top" />
      </Navbar>
      <Container as="main" className="of-page of-tab-page">
        <TabPage />
      </Container>
      <Tabs placement="bottom" />
    </>
  );
}

let started = false;

export function App() {
  const authInitialized = useApp((s) => s.authInitialized);
  const website = useApp((s) => !!s.parishWebsiteId);
  const activeDetail = useApp((s) => s.activeDetail);

  useEffect(() => {
    // StrictMode mounts twice in development; start-up runs once.
    if (!started) {
      started = true;
      void initApp();
    }
    const onPop = () => parseUrl();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // A parish website reads as a site, not an app: design-kit's site variant
  // swaps the grouped background and tighter rhythm for editorial spacing.
  useEffect(() => applyTheme({ variant: website ? 'site' : 'app' }), [website]);

  if (!authInitialized) return <Splash />;
  return (
    <>
      {website ? (
        <ParishWebsite />
      ) : activeDetail ? (
        <Detail key={activeDetail} id={activeDetail} />
      ) : (
        <TabShell />
      )}
      <ParishPicker />
      <GiveConfirm />
    </>
  );
}
