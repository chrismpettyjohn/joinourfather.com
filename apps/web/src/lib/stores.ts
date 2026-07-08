import { writable, get } from 'svelte/store';
import type { PageId, ScheduleView } from './types';
import { AuthSDK, DonationSDK, FeatureFlagsSDK, ParishSDK, CheckInSDK, SaintSDK } from '@parishhaven/sdk';
import { type FeatureFlagName, getAllFeatureFlags, type CheckInWire, type SaintWire } from '@parishhaven/types';

export const authSDK = new AuthSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const donationSDK = new DonationSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const featureFlagsSDK = new FeatureFlagsSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const parishSDK = new ParishSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const checkInSDK = new CheckInSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const saintSDK = new SaintSDK(import.meta.env.VITE_API_URL || 'http://localhost:3000/api');
export const currentUser = writable<any | null>(null);
export const authInitialized = writable<boolean>(false);
export const checkIns = writable<CheckInWire[]>([]);
export const todaySaint = writable<SaintWire | null>(null);
export const selectedSaint = writable<SaintWire | null>(null);

const getInitialFlags = () => {
  if (typeof document === 'undefined') {
    return getAllFeatureFlags(null);
  }
  return getAllFeatureFlags(document.cookie);
};

export const featureFlags = writable<Record<FeatureFlagName, boolean>>(getInitialFlags());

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
export const theme = writable<string>(
  localStorage.getItem('ph-theme') ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
);

theme.subscribe(val => {
  localStorage.setItem('ph-theme', val);
  document.documentElement.setAttribute('data-theme', val);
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
    } else if (detail.startsWith('person-') || detail.startsWith('group-')) {
      path = '/profile/' + detail;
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

export function showDetail(id: string) {
  activeDetail.set(id);
  activeModal.set(null);
  setHash();
}

export function hideDetail(id: string) {
  if (get(activeDetail) === id) {
    activeDetail.set(null);
    setHash();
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
  const cur = get(currentPage);
  if (cur !== page) {
    pageHistory.update(h => [...h, cur]);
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
  } catch (err: any) {
    console.error('Failed to create donation session', err);
    alert('Failed to initiate donation session: ' + (err.message || err));
  }
}

export async function handleStripeOnboard() {
  const parish = get(selectedGiveParish);
  try {
    const res = await donationSDK.onboardStripe(parish);
    if (res && res.url) {
      window.location.href = res.url;
    }
  } catch (err: any) {
    console.error('Failed to start Stripe onboarding', err);
    alert('Failed to initiate Stripe onboarding: ' + (err.message || err));
  }
}

export function setParishTab(tab: string) {
  parishTab.set(tab);
  setHash();
}

export function selectOnboardingParish(el: HTMLElement) {
  document.querySelectorAll('#detail-onboarding .card, #detail-onboarding .card-padded').forEach(function(card) {
    (card as HTMLElement).style.borderColor = 'transparent';
    var radio = card.querySelector('.parish-radio');
    if (radio) {
      (radio as HTMLElement).style.borderColor = '#E5E1D8';
      (radio as HTMLElement).style.background = 'transparent';
      (radio as HTMLElement).innerHTML = '';
    }
  });
  el.style.borderColor = '#D4A054';
  var radio = el.querySelector('.parish-radio');
  if (radio) {
    (radio as HTMLElement).style.borderColor = '#D4A054';
    (radio as HTMLElement).style.background = '#D4A054';
    (radio as HTMLElement).innerHTML = '<div style="width:8px;height:8px;background:white;border-radius:50%;"></div>';
  }
}

export function parseHash(path?: string) {
  const p = (path || window.location.pathname).replace(/\/$/, '') || '/home';
  const h = p.startsWith('/') ? p.slice(1) : p;
  if (!h) return;

  const pages: PageId[] = ['home', 'explore', 'pray', 'give', 'you'];

  if (pages.includes(h as PageId)) {
    currentPage.set(h as PageId);
    activeDetail.set(null);
    activeModal.set(null);
    if (h === 'give') {
      selectedGiveParish.set(get(selectedParish));
    }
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

export async function loadCheckIns() {
  try {
    const data = await checkInSDK.listMyCheckIns();
    checkIns.set(data || []);
  } catch (err) {
    console.error('Failed to load check-ins', err);
  }
}

export async function checkInParish(parishId: string, notes: string) {
  try {
    const newCheckIn = await checkInSDK.checkIn({ parishId, notes });
    checkIns.update(list => [newCheckIn, ...list]);
    return newCheckIn;
  } catch (err: any) {
    console.error('Failed to record check-in', err);
    alert('Failed to record check-in: ' + (err.message || err));
    throw err;
  }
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
      authSDK.me().then(res => {
        if (res && res.user) {
          currentUser.set(res.user);
          loadCheckIns();
        } else {
          currentUser.set(null);
        }
      }),
      syncFeatureFlags(),
      loadTodaySaint()
    ]);
  } catch (err) {
    console.error('Failed to fetch auth state / feature flags:', err);
    currentUser.set(null);
  } finally {
    authInitialized.set(true);
  }
}

export async function loginUser(input: any) {
  const res = await authSDK.login(input);
  if (res && res.user) {
    currentUser.set(res.user);
    loadCheckIns();
  }
  return res;
}

export async function registerUser(input: any) {
  const res = await authSDK.register(input);
  if (res && res.user) {
    currentUser.set(res.user);
    loadCheckIns();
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
    checkIns.set([]);
    navigate('home');
  }
}
