import { writable, derived, get } from 'svelte/store';
import {
  AuthSDK,
  DonationSDK,
  FeatureFlagsSDK,
  ParishSDK,
  SaintSDK,
  PrayerSDK,
} from '@ourfather/sdk';
import {
  type FeatureFlagName,
  getAllFeatureFlags,
  type SaintWire,
  type PrayerWire,
  type CreatePrayerInput,
  type UpdatePrayerInput,
  type AuthWire,
  type LoginInput,
  type RegisterInput,
} from '@ourfather/types';

import type { PageId, ScheduleView } from './types';

import { API_URL } from './config';

/** Turns anything thrown into something worth showing a person. */
function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const authSDK = new AuthSDK(API_URL);
export const donationSDK = new DonationSDK(API_URL);
export const featureFlagsSDK = new FeatureFlagsSDK(API_URL);
export const parishSDK = new ParishSDK(API_URL);
export const saintSDK = new SaintSDK(API_URL);
export const prayerSDK = new PrayerSDK(API_URL);
/** Exactly what `/auth/me` returns - see AuthWire in @ourfather/types. */
export type CurrentUser = AuthWire['user'];

export const currentUser = writable<CurrentUser>(null);
export const authInitialized = writable<boolean>(false);
export const todaySaint = writable<SaintWire | null>(null);
export const selectedSaint = writable<SaintWire | null>(null);
export const prayers = writable<PrayerWire[]>([]);
export const selectedPrayerSlug = writable<string | null>(null);
export const prayersLoading = writable<boolean>(false);

/** True when the signed-in user is a global admin (`is_super_admin`). */
export const isGlobalAdmin = derived(currentUser, ($user) => !!$user?.isSuperAdmin);

/** True when nobody is signed in — i.e. the visitor is browsing as a guest. */
export const isGuest = derived(currentUser, ($user) => !$user);

export const selectedPrayer = derived(
  [prayers, selectedPrayerSlug],
  ([$prayers, $slug]) => $prayers.find((p) => p.slug === $slug) || null,
);

const getInitialFlags = () => {
  if (typeof document === 'undefined') {
    return getAllFeatureFlags(null);
  }
  return getAllFeatureFlags(document.cookie);
};

export const featureFlags = writable<Record<FeatureFlagName, boolean>>(getInitialFlags());

/**
 * The visitor's last known location, shared across the map views so we ask the
 * browser for permission once and reuse the answer. `null` means we haven't
 * resolved a position yet (either not asked, denied, or still pending).
 */
export const userLocation = writable<{ lat: number; lng: number; accuracy: number } | null>(null);

let locationRequested = false;

/**
 * Ask the browser for the visitor's location and publish it to `userLocation`.
 * Safe to call repeatedly — the actual geolocation prompt only fires once per
 * session. Pass `force` to re-query (e.g. a "locate me" button tap).
 */
export function requestLocation(force = false): void {
  if (!('geolocation' in navigator)) return;
  if (locationRequested && !force) return;
  locationRequested = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLocation.set({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      });
    },
    () => {
      // Denied or unavailable — leave `userLocation` as-is so the map falls
      // back to centering on the nearby parishes.
    },
    { timeout: 8000, enableHighAccuracy: true, maximumAge: 60000 },
  );
}

export const currentPage = writable<PageId>('home');
export const pageHistory = writable<PageId[]>([]);
export const selectedParish = writable<string>('st-marys');
export const selectedGiveParish = writable<string>('st-marys');
export const selectedGiveAmount = writable<number>(50);
export const activeDetail = writable<string | null>(null);
export const activeModal = writable<string | null>(null);
export const scheduleView = writable<ScheduleView>('daily');
export const selectedPostId = writable<string | null>(null);
export const likedByNames = writable<string[]>([]);
export const parishTab = writable<string>('schedule');
export const parishWebsiteId = writable<string | null>(null);
export type ThemeName = 'light' | 'dark' | 'royal';
const storedTheme = localStorage.getItem('ph-theme');
export const theme = writable<ThemeName>(
  storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'royal'
    ? storedTheme
    : window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
);

theme.subscribe((val) => {
  localStorage.setItem('ph-theme', val);
  document.documentElement.setAttribute('data-theme', val);
});

// The UI is built from px values and inline styles, so a root `zoom` is the
// only lever that scales text (and everything with it) without touching every
// component. Medium is the un-zoomed baseline.
export type TextSize = 'small' | 'medium' | 'large';
const textSizeZoom: Record<TextSize, string> = { small: '0.9', medium: '1', large: '1.12' };
const storedTextSize = localStorage.getItem('ph-text-size');
export const textSize = writable<TextSize>(
  storedTextSize === 'small' || storedTextSize === 'medium' || storedTextSize === 'large'
    ? storedTextSize
    : 'medium',
);

textSize.subscribe((val) => {
  localStorage.setItem('ph-text-size', val);
  document.documentElement.style.zoom = textSizeZoom[val];
});

function setHash() {
  const page = get(currentPage);
  const detail = get(activeDetail);
  const modal = get(activeModal);
  const pTab = get(parishTab);
  const webId = get(parishWebsiteId);

  let path = '/';
  if (webId) {
    path = '/parish-web/' + webId;
  } else if (modal) {
    path = '/' + modal;
  } else if (detail) {
    if (detail === 'parish') {
      path = '/parish/' + get(selectedParish) + '/' + pTab;
    } else if (detail === 'prayer' && get(selectedPrayerSlug)) {
      path = '/prayer/' + get(selectedPrayerSlug);
    } else if (detail.startsWith('person-') || detail.startsWith('group-')) {
      path = '/profile/' + detail;
    } else if (detail.startsWith('settings-')) {
      path = '/settings/' + detail.slice('settings-'.length);
    } else {
      path = '/' + detail;
    }
  } else if (page === 'give') {
    path = '/give';
  } else {
    path = '/' + page;
  }

  if (window.location.pathname !== path) {
    history.pushState(null, '', path);
  }
}

export function openParishWebsite(parishId: string) {
  selectedParish.set(parishId);
  parishWebsiteId.set(parishId);
  activeDetail.set(null);
  activeModal.set(null);
  setHash();
}

export function closeParishWebsite() {
  parishWebsiteId.set(null);
  setHash();
}

// Detail overlays replace the page inside the same scroll container, so the
// page's scroll position is saved when one opens and restored when it closes.
// Without this a sub-page opened from a scrolled-down list starts mid-content
// with its header out of view.
let detailReturnScroll = 0;

export function showDetail(id: string) {
  const scroller = document.getElementById('page-scroll');
  detailReturnScroll = scroller?.scrollTop ?? 0;
  activeDetail.set(id);
  activeModal.set(null);
  setHash();
  scroller?.scrollTo({ top: 0, behavior: 'instant' });
}

export function hideDetail(id: string) {
  if (get(activeDetail) === id) {
    activeDetail.set(null);
    setHash();
    // Restore after Svelte re-renders the underlying page, unless another
    // detail was opened in the same tick (detail-to-detail navigation).
    setTimeout(() => {
      if (!get(activeDetail)) {
        document
          .getElementById('page-scroll')
          ?.scrollTo({ top: detailReturnScroll, behavior: 'instant' });
      }
    }, 0);
  }
}

export function showModal(id: string) {
  activeModal.set(id);
  activeDetail.set(null);
  setHash();
}

export function hideModal(id: string) {
  if (get(activeModal) === id) {
    activeModal.set(null);
    setHash();
  }
}

export function navigate(page: PageId) {
  // Home, Give and You are hidden for guests; redirect to Explore.
  if ((page === 'home' || page === 'give' || page === 'settings') && get(isGuest)) {
    page = 'explore';
  }
  const cur = get(currentPage);
  if (cur !== page) {
    pageHistory.update((h) => [...h, cur]);
  }
  activeDetail.set(null);
  activeModal.set(null);
  currentPage.set(page);
  parishTab.set('schedule');
  setHash();
}

export function showPostDetail(postId: string) {
  if (!get(featureFlags)['enable-posts']) return;
  selectedPostId.set(postId);
  showDetail('post-view');
}

export function showLikedBy(names: string[]) {
  if (!get(featureFlags)['enable-posts']) return;
  likedByNames.set(names);
  showDetail('liked-by');
}

export function showProfile(profileId: string) {
  if (profileId === 'parish') {
    showDetail('parish');
  } else {
    showDetail(profileId);
  }
}

export function sharePost() {
  alert('Post link copied to clipboard! Share with your friends.');
}

export function openParishPicker() {
  showModal('parish-picker');
}

export function closeParishPicker() {
  hideModal('parish-picker');
}

export function selectParish(parishId: string) {
  selectedParish.set(parishId);
}

export function selectParishAndClose(parishId: string) {
  selectParish(parishId);
  closeParishPicker();
  if (parishId === 'st-marys') {
    navigate('home');
  }
}

export function selectGiveParish(parishId: string) {
  selectedGiveParish.set(parishId);
  setHash();
}

export function selectAmount(amount: number) {
  selectedGiveAmount.set(amount);
}

export async function handleGiveClick() {
  const amount = get(selectedGiveAmount);
  const parish = get(selectedGiveParish);
  if (amount <= 0) {
    alert('Please select an amount to give.');
    return;
  }
  try {
    const res = await donationSDK.createDonationSession(parish, amount * 100);
    if (res && res.url) {
      window.location.href = res.url;
    }
  } catch (err) {
    console.error('Failed to create donation session', err);
    alert('Failed to initiate donation session: ' + describe(err));
  }
}

export async function handleStripeOnboard() {
  const parish = get(selectedGiveParish);
  try {
    const res = await donationSDK.onboardStripe(parish);
    if (res && res.url) {
      window.location.href = res.url;
    }
  } catch (err) {
    console.error('Failed to start Stripe onboarding', err);
    alert('Failed to initiate Stripe onboarding: ' + describe(err));
  }
}

export function setParishTab(tab: string) {
  parishTab.set(tab);
  setHash();
}

export function parseHash(path?: string) {
  // Home is hidden for guests, so an unauthenticated visitor's default
  // landing page (bare `/`) is Explore rather than Home.
  const guest = get(isGuest);
  const defaultPath = guest ? '/explore' : '/home';
  const p = (path || window.location.pathname).replace(/\/$/, '') || defaultPath;
  const h = p.startsWith('/') ? p.slice(1) : p;
  if (!h) return;

  const pages: PageId[] = ['home', 'explore', 'pray', 'give', 'settings'];

  if (pages.includes(h as PageId)) {
    // Guests never see Home, Give or You — send them to Explore instead.
    const page =
      guest && (h === 'home' || h === 'give' || h === 'settings')
        ? ('explore' as PageId)
        : (h as PageId);
    currentPage.set(page);
    activeDetail.set(null);
    activeModal.set(null);
    if (h === 'give') {
      selectedGiveParish.set(get(selectedParish));
    }
    return;
  }

  // /settings/{sub} — settings sub-pages (notifications, theme, language, about)
  const settingsMatch = h.match(/^settings\/([^/]+)$/);
  if (settingsMatch) {
    // You is hidden for guests; settings sub-pages are off-limits too.
    if (guest) {
      currentPage.set('explore');
      activeDetail.set(null);
      activeModal.set(null);
      return;
    }
    currentPage.set('settings');
    activeDetail.set('settings-' + settingsMatch[1]);
    activeModal.set(null);
    return;
  }

  // /parish-web/{id} — full website view
  const parishWebMatch = h.match(/^parish-web\/([^/]+)$/);
  if (parishWebMatch) {
    const parishId = parishWebMatch[1];
    selectedParish.set(parishId);
    parishWebsiteId.set(parishId);
    currentPage.set('home');
    activeDetail.set(null);
    activeModal.set(null);
    return;
  }

  // /parish/{id}/{view} — in-app profile overlay
  const parishMatch = h.match(/^parish\/([^/]+)(?:\/(.+))?$/);
  if (parishMatch) {
    const parishId = parishMatch[1];
    const view = parishMatch[2] || 'schedule';
    selectedParish.set(parishId);
    currentPage.set('home');
    activeDetail.set('parish');
    parishTab.set(view);
    activeModal.set(null);
    return;
  }

  // /prayer/{slug}
  const prayerMatch = h.match(/^prayer\/([^/]+)$/);
  if (prayerMatch) {
    selectedPrayerSlug.set(prayerMatch[1]);
    currentPage.set('pray');
    activeDetail.set('prayer');
    activeModal.set(null);
    return;
  }

  // /profile/{id}
  if (h.startsWith('profile/')) {
    const profileId = h.slice(8);
    currentPage.set('home');
    activeDetail.set(profileId);
    activeModal.set(null);
    return;
  }

  // Modals
  if (['parish-picker', 'give-confirm'].includes(h)) {
    activeModal.set(h);
    activeDetail.set(null);
    return;
  }

  // Other overlays (readings, saint, notifications, etc.)
  if ((h === 'post-view' || h === 'liked-by') && !get(featureFlags)['enable-posts']) {
    currentPage.set('home');
    activeDetail.set(null);
    activeModal.set(null);
    return;
  }
  activeDetail.set(h);
  activeModal.set(null);
}

export async function syncFeatureFlags() {
  try {
    const res = await featureFlagsSDK.getAll();
    if (res && res.flags) {
      featureFlags.set(res.flags);
    }
  } catch (err) {
    console.error('Failed to sync feature flags from backend:', err);
  }
}

export function isFeatureActive(flag: FeatureFlagName): boolean {
  return get(featureFlags)[flag];
}

export function setFeatureFlagOverride(flag: FeatureFlagName, val: boolean | null) {
  if (typeof document === 'undefined') return;

  if (val === null) {
    document.cookie = `ff_${flag}=; path=/; max-age=0;`;
  } else {
    document.cookie = `ff_${flag}=${val}; path=/; max-age=${60 * 60 * 24 * 365};`;
  }

  featureFlags.set(getAllFeatureFlags(document.cookie));
}

export async function loadPrayers() {
  prayersLoading.set(true);
  try {
    // Global admins also get drafts so unpublished prayers stay reachable in the admin list.
    const res = await prayerSDK.list(1, 100, get(isGlobalAdmin));
    prayers.set(res?.data || []);
  } catch (err) {
    console.error('Failed to load prayers', err);
  } finally {
    prayersLoading.set(false);
  }
}

export function showPrayer(slug: string) {
  selectedPrayerSlug.set(slug);
  showDetail('prayer');
}

export async function createPrayer(input: CreatePrayerInput) {
  const created = await prayerSDK.create(input);
  await loadPrayers();
  return created;
}

export async function updatePrayer(id: string, input: UpdatePrayerInput) {
  const updated = await prayerSDK.update(id, input);
  await loadPrayers();
  return updated;
}

export async function deletePrayer(id: string) {
  await prayerSDK.remove(id);
  await loadPrayers();
}

export async function loadTodaySaint() {
  try {
    const data = await saintSDK.getToday();
    todaySaint.set(data || null);
  } catch (err) {
    console.error('Failed to load today saint', err);
  }
}

export async function loadSaintDetails(id: string) {
  try {
    const data = await saintSDK.getById(id);
    selectedSaint.set(data || null);
  } catch (err) {
    console.error('Failed to load saint details', err);
  }
}

export async function checkAuthState() {
  try {
    await Promise.all([
      authSDK.me().then((res) => {
        if (res && res.user) {
          currentUser.set(res.user);
        } else {
          currentUser.set(null);
        }
      }),
      syncFeatureFlags(),
      loadTodaySaint(),
    ]);
    // Runs after `me()` so admins get drafts included on the first load.
    await loadPrayers();
  } catch (err) {
    console.error('Failed to fetch auth state / feature flags:', err);
    currentUser.set(null);
  } finally {
    authInitialized.set(true);
  }
}

export async function loginUser(input: LoginInput) {
  const res = await authSDK.login(input);
  if (res && res.user) {
    currentUser.set(res.user);
    // Re-fetch so a global admin picks up drafts straight after signing in.
    void loadPrayers();
  }
  return res;
}

export async function registerUser(input: RegisterInput) {
  const res = await authSDK.register(input);
  if (res && res.user) {
    currentUser.set(res.user);
    void loadPrayers();
  }
  return res;
}

export async function logoutUser() {
  try {
    await authSDK.logout();
  } catch (err) {
    console.error('Logout error:', err);
  } finally {
    currentUser.set(null);
    // Drops any drafts the previous admin session had loaded.
    void loadPrayers();
    navigate('home');
  }
}
