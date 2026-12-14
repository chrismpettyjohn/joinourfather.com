import { useMemo } from 'react';
import { create } from 'zustand';
import { applyTheme } from '@ex-operato/design-kit';
import {
  AuthSDK,
  SaintSDK,
  ParishSDK,
  PrayerSDK,
  DonationSDK,
  FeatureFlagsSDK,
} from '@ourfather/sdk';
import {
  type AuthWire,
  type LoginInput,
  type PrayerWire,
  type SaintWire,
  type RegisterInput,
  getAllFeatureFlags,
  type FeatureFlagName,
  type CreatePrayerInput,
  type UpdatePrayerInput,
} from '@ourfather/types';

import type { PageId } from './types';

import { API_URL } from './config';

// Application state lives in one zustand store. Components read it with
// `useApp(selector)`; the actions below read and write it with `get()`/`set()`,
// which are synchronous, so `setUrl` always sees the state just written.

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

export type ThemeName = 'light' | 'dark' | 'royal';
export type TextSize = 'small' | 'medium' | 'large';
type Location = { lat: number; lng: number; accuracy: number };

type AppState = {
  currentUser: CurrentUser;
  authInitialized: boolean;
  todaySaint: SaintWire | null;
  selectedSaint: SaintWire | null;
  prayers: PrayerWire[];
  selectedPrayerSlug: string | null;
  prayersLoading: boolean;
  featureFlags: Record<FeatureFlagName, boolean>;
  /**
   * The visitor's last known location, shared across the map views so we ask the
   * browser for permission once and reuse the answer. `null` means we haven't
   * resolved a position yet (either not asked, denied, or still pending).
   */
  userLocation: Location | null;
  currentPage: PageId;
  selectedParish: string;
  selectedGiveParish: string;
  selectedGiveAmount: number;
  activeDetail: string | null;
  activeModal: string | null;
  selectedPostId: string | null;
  likedByNames: string[];
  parishTab: string;
  parishWebsiteId: string | null;
  theme: ThemeName;
  textSize: TextSize;
};

const THEMES: readonly ThemeName[] = ['light', 'dark', 'royal'];
const TEXT_SIZES: readonly TextSize[] = ['small', 'medium', 'large'];

function stored<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    const value = localStorage.getItem(key);
    return allowed.find((a) => a === value) ?? null;
  } catch {
    return null;
  }
}

export const useApp = create<AppState>(() => ({
  currentUser: null,
  authInitialized: false,
  todaySaint: null,
  selectedSaint: null,
  prayers: [],
  selectedPrayerSlug: null,
  prayersLoading: false,
  featureFlags: getAllFeatureFlags(typeof document === 'undefined' ? null : document.cookie),
  userLocation: null,
  currentPage: 'home',
  selectedParish: 'st-marys',
  selectedGiveParish: 'st-marys',
  selectedGiveAmount: 50,
  activeDetail: null,
  activeModal: null,
  selectedPostId: null,
  likedByNames: [],
  parishTab: 'schedule',
  parishWebsiteId: null,
  theme:
    stored('ph-theme', THEMES) ??
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  textSize: stored('ph-text-size', TEXT_SIZES) ?? 'medium',
}));

const get = useApp.getState;
const set = useApp.setState;

// Plain reads and writes for the actions below. Components subscribe with
// `useApp(selector)` or the hooks at the end of this block instead.
const todaySaint = () => get().todaySaint;
const featureFlags = () => get().featureFlags;
const currentPage = () => get().currentPage;
const selectedParish = () => get().selectedParish;
const selectedGiveParish = () => get().selectedGiveParish;
const selectedGiveAmount = () => get().selectedGiveAmount;
const activeDetail = () => get().activeDetail;
const activeModal = () => get().activeModal;
const parishTab = () => get().parishTab;
const parishWebsiteId = () => get().parishWebsiteId;
const selectedPrayerSlug = () => get().selectedPrayerSlug;

const setCurrentUser = (currentUser: CurrentUser) => set({ currentUser });
const setTodaySaint = (todaySaint: SaintWire | null) => set({ todaySaint });
const setSelectedSaint = (selectedSaint: SaintWire | null) => set({ selectedSaint });
const setPrayers = (prayers: PrayerWire[]) => set({ prayers });
const setSelectedPrayerSlug = (selectedPrayerSlug: string | null) => set({ selectedPrayerSlug });
const setPrayersLoading = (prayersLoading: boolean) => set({ prayersLoading });
const setFeatureFlags = (featureFlags: Record<FeatureFlagName, boolean>) => set({ featureFlags });
const setUserLocation = (userLocation: Location | null) => set({ userLocation });
const setCurrentPage = (currentPage: PageId) => set({ currentPage });
const setSelectedParish = (selectedParish: string) => set({ selectedParish });
const setSelectedGiveParish = (selectedGiveParish: string) => set({ selectedGiveParish });
const setSelectedGiveAmount = (selectedGiveAmount: number) => set({ selectedGiveAmount });
const setActiveDetail = (activeDetail: string | null) => set({ activeDetail });
const setActiveModal = (activeModal: string | null) => set({ activeModal });
const setSelectedPostId = (selectedPostId: string | null) => set({ selectedPostId });
const setLikedByNames = (likedByNames: string[]) => set({ likedByNames });
const setParishTabSignal = (parishTab: string) => set({ parishTab });
const setParishWebsiteId = (parishWebsiteId: string | null) => set({ parishWebsiteId });
const setAuthInitialized = (authInitialized: boolean) => set({ authInitialized });

/** True when the signed-in user is a global admin (`is_super_admin`). */
export const selectIsGlobalAdmin = (s: AppState) => !!s.currentUser?.isSuperAdmin;

/** True when nobody is signed in - the visitor is browsing as a guest. */
export const selectIsGuest = (s: AppState) => !s.currentUser;

const isGlobalAdmin = () => selectIsGlobalAdmin(get());
const isGuest = () => selectIsGuest(get());

export const useIsGuest = () => useApp(selectIsGuest);
export const useIsGlobalAdmin = () => useApp(selectIsGlobalAdmin);

export function useSelectedPrayer() {
  return useApp((s) => s.prayers.find((p) => p.slug === s.selectedPrayerSlug) ?? null);
}

export function usePublishedPrayers() {
  const prayers = useApp((s) => s.prayers);
  return useMemo(() => prayers.filter((p) => p.isPublished), [prayers]);
}

let locationRequested = false;

/**
 * Ask the browser for the visitor's location and publish it to `userLocation`.
 * Safe to call repeatedly - the actual geolocation prompt only fires once per
 * session. Pass `force` to re-query (e.g. a "locate me" button tap).
 */
export function requestLocation(force = false): void {
  if (!('geolocation' in navigator)) return;
  if (locationRequested && !force) return;
  locationRequested = true;
  navigator.geolocation.getCurrentPosition(
    (pos) =>
      setUserLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      }),
    () => {
      // Denied or unavailable - leave `userLocation` as-is so the map falls
      // back to centering on the nearby parishes.
    },
    { timeout: 8000, enableHighAccuracy: true, maximumAge: 60000 },
  );
}

// ---- Appearance ----

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or storage disabled: the choice lasts for this visit.
  }
}

/**
 * Light and dark are design-kit's own schemes. Royal is the dark scheme with
 * the burgundy surfaces in `app.css`, selected by `data-theme`.
 */
function applyAppTheme(name: ThemeName) {
  applyTheme({ scheme: name === 'light' ? 'light' : 'dark' });
  document.documentElement.dataset.theme = name;
}

// design-kit sizes its type in px, so a root `zoom` is the one lever that scales
// text (and everything with it) without touching every component. Medium is the
// un-zoomed baseline.
const TEXT_ZOOM: Record<TextSize, string> = { small: '0.9', medium: '1', large: '1.12' };

function applyTextSize(size: TextSize) {
  document.documentElement.style.zoom = TEXT_ZOOM[size];
}

applyAppTheme(get().theme);
applyTextSize(get().textSize);

export function setTheme(name: ThemeName) {
  set({ theme: name });
  store('ph-theme', name);
  applyAppTheme(name);
}

export function setTextSize(size: TextSize) {
  set({ textSize: size });
  store('ph-text-size', size);
  applyTextSize(size);
}

// ---- Routing ----

/** Pushes the path for the state just written. */
function setUrl() {
  const page = currentPage();
  const detail = activeDetail();
  const modal = activeModal();
  const webId = parishWebsiteId();

  let path: string;
  if (webId) {
    path = '/parish-web/' + webId;
  } else if (modal) {
    path = '/' + modal;
  } else if (detail) {
    if (detail === 'parish') {
      path = '/parish/' + selectedParish() + '/' + parishTab();
    } else if (detail === 'prayer' && selectedPrayerSlug()) {
      path = '/prayer/' + selectedPrayerSlug();
    } else if (detail.startsWith('person-') || detail.startsWith('group-')) {
      path = '/profile/' + detail;
    } else if (detail.startsWith('settings-')) {
      path = '/settings/' + detail.slice('settings-'.length);
    } else {
      path = '/' + detail;
    }
  } else {
    path = '/' + page;
  }

  if (window.location.pathname !== path) {
    history.pushState(null, '', path);
  }
}

export function openParishWebsite(parishId: string) {
  setSelectedParish(parishId);
  setParishWebsiteId(parishId);
  setActiveDetail(null);
  setActiveModal(null);
  setUrl();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function closeParishWebsite() {
  setParishWebsiteId(null);
  setUrl();
}

// Detail pages replace the tab page in the same document, so the page's scroll
// position is saved when one opens and restored when it closes. Without this a
// sub-page opened from a scrolled-down list starts mid-content with its header
// out of view.
let detailReturnScroll = 0;

export function showDetail(id: string) {
  if (!activeDetail()) detailReturnScroll = window.scrollY;
  setActiveDetail(id);
  setActiveModal(null);
  setUrl();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function hideDetail(id: string) {
  if (activeDetail() !== id) return;
  setActiveDetail(null);
  setUrl();
  // Restore once the tab page is back in the DOM, unless another detail was
  // opened in the same tick.
  requestAnimationFrame(() => {
    if (!activeDetail()) window.scrollTo({ top: detailReturnScroll, behavior: 'instant' });
  });
}

export function showModal(id: string) {
  setActiveModal(id);
  setActiveDetail(null);
  setUrl();
}

export function hideModal(id: string) {
  if (activeModal() !== id) return;
  setActiveModal(null);
  setUrl();
}

export function navigate(page: PageId) {
  // Home, Give and You are hidden for guests; redirect to Explore.
  if ((page === 'home' || page === 'give' || page === 'settings') && isGuest()) {
    page = 'explore';
  }
  setActiveDetail(null);
  setActiveModal(null);
  setCurrentPage(page);
  setParishTabSignal('schedule');
  setUrl();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function showPostDetail(postId: string) {
  if (!featureFlags()['enable-posts']) return;
  setSelectedPostId(postId);
  showDetail('post-view');
}

export function showLikedBy(names: string[]) {
  if (!featureFlags()['enable-posts']) return;
  setLikedByNames(names);
  showDetail('liked-by');
}

export function showProfile(profileId: string) {
  showDetail(profileId === 'parish' ? 'parish' : profileId);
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
  setSelectedParish(parishId);
}

export function showParish(parishId: string) {
  setSelectedParish(parishId);
  showDetail('parish');
}

export function selectParishAndClose(parishId: string) {
  selectParish(parishId);
  closeParishPicker();
  if (parishId === 'st-marys') navigate('home');
}

export function selectGiveParish(parishId: string) {
  setSelectedGiveParish(parishId);
  setUrl();
}

export function selectAmount(amount: number) {
  setSelectedGiveAmount(amount);
}

export async function handleGiveClick() {
  const amount = selectedGiveAmount();
  const parish = selectedGiveParish();
  if (amount <= 0) {
    alert('Please select an amount to give.');
    return;
  }
  try {
    const res = await donationSDK.createDonationSession(parish, amount * 100);
    if (res?.url) window.location.href = res.url;
  } catch (err) {
    console.error('Failed to create donation session', err);
    alert('Failed to initiate donation session: ' + describe(err));
  }
}

export async function handleStripeOnboard() {
  try {
    const res = await donationSDK.onboardStripe(selectedGiveParish());
    if (res?.url) window.location.href = res.url;
  } catch (err) {
    console.error('Failed to start Stripe onboarding', err);
    alert('Failed to initiate Stripe onboarding: ' + describe(err));
  }
}

export function setParishTab(tab: string) {
  setParishTabSignal(tab);
  setUrl();
}

const PAGES: readonly PageId[] = ['home', 'explore', 'pray', 'give', 'settings'];

/** Restores the state a path describes - on load and on back/forward. */
export function parseUrl(path?: string) {
  // Home is hidden for guests, so an unauthenticated visitor's default
  // landing page (bare `/`) is Explore rather than Home.
  const guest = isGuest();
  const p = (path || window.location.pathname).replace(/\/$/, '') || (guest ? '/explore' : '/home');
  const h = p.startsWith('/') ? p.slice(1) : p;
  if (!h) return;

  const show = (page: PageId, detail: string | null = null, modal: string | null = null) => {
    setCurrentPage(page);
    setActiveDetail(detail);
    setActiveModal(modal);
    setParishWebsiteId(null);
  };

  const page = PAGES.find((x) => x === h);
  if (page) {
    // Guests never see Home, Give or You - send them to Explore instead.
    show(guest && (page === 'home' || page === 'give' || page === 'settings') ? 'explore' : page);
    if (page === 'give') setSelectedGiveParish(selectedParish());
    return;
  }

  // /settings/{sub} - settings sub-pages (notifications, theme, language, about)
  const settings = h.match(/^settings\/([^/]+)$/);
  if (settings?.[1]) {
    // You is hidden for guests; its sub-pages are off-limits too.
    if (guest) show('explore');
    else show('settings', 'settings-' + settings[1]);
    return;
  }

  // /parish-web/{id} - full website view
  const web = h.match(/^parish-web\/([^/]+)$/);
  if (web?.[1]) {
    show('home');
    setSelectedParish(web[1]);
    setParishWebsiteId(web[1]);
    return;
  }

  // /parish/{id}/{view} - in-app parish profile
  const parish = h.match(/^parish\/([^/]+)(?:\/(.+))?$/);
  if (parish?.[1]) {
    setSelectedParish(parish[1]);
    setParishTabSignal(parish[2] || 'schedule');
    show('home', 'parish');
    return;
  }

  // /prayer/{slug}
  const prayer = h.match(/^prayer\/([^/]+)$/);
  if (prayer?.[1]) {
    setSelectedPrayerSlug(prayer[1]);
    show('pray', 'prayer');
    return;
  }

  // /profile/{id}
  if (h.startsWith('profile/')) {
    show('home', h.slice('profile/'.length));
    return;
  }

  if (h === 'parish-picker' || h === 'give-confirm') {
    show(currentPage(), null, h);
    return;
  }

  if ((h === 'post-view' || h === 'liked-by') && !featureFlags()['enable-posts']) {
    show('home');
    return;
  }

  // Other detail pages (readings, saint, notifications, etc.)
  show(currentPage(), h);
}

// ---- Feature flags ----

export async function syncFeatureFlags() {
  try {
    const res = await featureFlagsSDK.getAll();
    if (res?.flags) setFeatureFlags(res.flags);
  } catch (err) {
    console.error('Failed to sync feature flags from backend:', err);
  }
}

export function setFeatureFlagOverride(flag: FeatureFlagName, val: boolean | null) {
  if (val === null) {
    document.cookie = `ff_${flag}=; path=/; max-age=0;`;
  } else {
    document.cookie = `ff_${flag}=${val}; path=/; max-age=${60 * 60 * 24 * 365};`;
  }
  setFeatureFlags(getAllFeatureFlags(document.cookie));
}

// ---- Prayers and saints ----

export async function loadPrayers() {
  setPrayersLoading(true);
  try {
    // Global admins also get drafts so unpublished prayers stay reachable in the admin list.
    const res = await prayerSDK.list(1, 100, isGlobalAdmin());
    setPrayers(res?.data || []);
  } catch (err) {
    console.error('Failed to load prayers', err);
  } finally {
    setPrayersLoading(false);
  }
}

export function showPrayer(slug: string) {
  setSelectedPrayerSlug(slug);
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
    setTodaySaint((await saintSDK.getToday()) || null);
  } catch (err) {
    console.error('Failed to load today saint', err);
  }
}

export async function loadSaintDetails(id: string) {
  try {
    setSelectedSaint((await saintSDK.getById(id)) || null);
  } catch (err) {
    console.error('Failed to load saint details', err);
  }
}

/** Opens today's saint, fetching the full record when the API has one. */
export function showTodaySaint() {
  const saint = todaySaint();
  if (saint) void loadSaintDetails(saint.id);
  showDetail('saint');
}

// ---- Auth ----

export async function checkAuthState() {
  try {
    await Promise.all([
      authSDK.me().then((res) => setCurrentUser(res?.user ?? null)),
      syncFeatureFlags(),
      loadTodaySaint(),
    ]);
    await loadPrayers();
  } catch (err) {
    console.error('Failed to fetch auth state / feature flags:', err);
    setCurrentUser(null);
  }
}

/**
 * Start-up: who is signed in, then the page the URL names. The splash stays up
 * until both are known, so a guest never sees Home flash before Explore.
 */
export async function initApp() {
  await checkAuthState();
  parseUrl();
  setAuthInitialized(true);
  // Resolve the visitor's location up front so the map views can center on
  // them the moment they open. The prompt only fires once per session.
  requestLocation();
}

export async function loginUser(input: LoginInput) {
  const res = await authSDK.login(input);
  if (res?.user) {
    setCurrentUser(res.user);
    // Re-fetch so a global admin picks up drafts straight after signing in.
    void loadPrayers();
  }
  return res;
}

export async function registerUser(input: RegisterInput) {
  const res = await authSDK.register(input);
  if (res?.user) {
    setCurrentUser(res.user);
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
    setCurrentUser(null);
    // Drops any drafts the previous admin session had loaded.
    void loadPrayers();
    navigate('home');
  }
}
