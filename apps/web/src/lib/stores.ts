import { writable, get } from 'svelte/store';
import type { PageId, ScheduleView } from './types';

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
  selectedPostId.set(postId);
  showDetail('post-view');
}

export function showLikedBy(names: string[]) {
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

export function handleGiveClick() {
  showModal('give-confirm');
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
  activeDetail.set(h);
  activeModal.set(null);
}
