<script lang="ts">
  import BottomNav from './lib/components/BottomNav.svelte';
  import PageHome from './lib/pages/PageHome.svelte';
  import PageExplore from './lib/pages/PageExplore.svelte';
  import PagePray from './lib/pages/PagePray.svelte';
  import PageGive from './lib/pages/PageGive.svelte';
  import PageYou from './lib/pages/PageYou.svelte';
  import ParishDetail from './lib/overlays/ParishDetail.svelte';
  import ParishWebsite from './lib/overlays/ParishWebsite.svelte';
  import SaintDetail from './lib/overlays/SaintDetail.svelte';
  import PrayerDetail from './lib/overlays/PrayerDetail.svelte';
  import PrayerAdminDetail from './lib/overlays/PrayerAdminDetail.svelte';
  import ReadingsDetail from './lib/overlays/ReadingsDetail.svelte';
  import NotificationsDetail from './lib/overlays/NotificationsDetail.svelte';
  import PremiumDetail from './lib/overlays/PremiumDetail.svelte';
  import CuriousDetail from './lib/overlays/CuriousDetail.svelte';
  import SearchDetail from './lib/overlays/SearchDetail.svelte';
  import BookmarksDetail from './lib/overlays/BookmarksDetail.svelte';
  import SettingsDetail from './lib/overlays/SettingsDetail.svelte';
  import SettingsNotificationsDetail from './lib/overlays/SettingsNotificationsDetail.svelte';
  import SettingsThemeDetail from './lib/overlays/SettingsThemeDetail.svelte';
  import SettingsLanguageDetail from './lib/overlays/SettingsLanguageDetail.svelte';
  import OnboardingDetail from './lib/overlays/OnboardingDetail.svelte';
  import ClaimDetail from './lib/overlays/ClaimDetail.svelte';
  import PaymentDetail from './lib/overlays/PaymentDetail.svelte';
  import MapOverlay from './lib/overlays/MapOverlay.svelte';
  import ProfileOverlay from './lib/overlays/ProfileOverlay.svelte';
  import PostDetail from './lib/overlays/PostDetail.svelte';
  import LikedBy from './lib/overlays/LikedBy.svelte';
  import ParishPicker from './lib/modals/ParishPicker.svelte';
  import GiveConfirm from './lib/modals/GiveConfirm.svelte';
  import LoginGuard from './lib/components/LoginGuard.svelte';
  import { activeDetail, activeModal, selectedParish, parishWebsiteId, navigate, parseHash, currentPage, authInitialized, checkAuthState, featureFlags, isGuest } from './lib/stores';
  import { onMount } from 'svelte';

  function updateAppMode() {
    const app = document.getElementById('app');
    if (!app) return;
    let id: string | null = null;
    const unsubscribe = parishWebsiteId.subscribe(v => { id = v; });
    unsubscribe();
    if (id) {
      app.classList.add('website-mode');
    } else {
      app.classList.remove('website-mode');
    }
  }

  parishWebsiteId.subscribe(() => updateAppMode());

  onMount(async () => {
    await checkAuthState();
    parseHash();
    window.addEventListener('popstate', () => parseHash());
    updateAppMode();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const maxDistMi = 2.1;
        const zoom = maxDistMi / 69;
        const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon-zoom},${lat-zoom},${lon+zoom},${lat+zoom}&layer=mapnik`;
        const frame = document.getElementById('map-frame') as HTMLIFrameElement | null;
        if (frame) frame.src = src;
        const frame2 = document.getElementById('map-frame-explore') as HTMLIFrameElement | null;
        if (frame2) frame2.src = src;
      }, () => {}, { timeout: 5000, enableHighAccuracy: false });
    }
  });
</script>

{#if !$authInitialized}
  <div class="app-loading-screen">
    <div class="app-loading-logo">⛪</div>
    <div class="app-loading-title">Our Father</div>
    <div class="loading-spinner"></div>
  </div>
{:else}
  <div class="page-scroll" id="page-scroll">
    {#if $parishWebsiteId}
      <ParishWebsite />
    {:else if $activeDetail}
      <!-- Detail overlays render as pages (one screen at a time) -->
      <ParishDetail />
      <SaintDetail />
      <PrayerDetail />
      <PrayerAdminDetail />
      <ReadingsDetail />
      <NotificationsDetail />
      <PremiumDetail />
      <CuriousDetail />
      <SearchDetail />
      <BookmarksDetail />
      <SettingsDetail />
      <SettingsNotificationsDetail />
      <SettingsThemeDetail />
      <SettingsLanguageDetail />
      <OnboardingDetail />
      <ClaimDetail />
      <PaymentDetail />
      <MapOverlay />
      <ProfileOverlay />
      {#if $featureFlags['enable-posts']}
        <PostDetail />
        <LikedBy />
      {/if}
    {:else}
      <!-- Normal pages. Home is hidden for guests, who default to Explore. -->
      {#if $currentPage === 'home' && !$isGuest}
        <PageHome />
      {:else if $currentPage === 'explore' && $featureFlags['enable-explore']}
        <PageExplore />
      {:else if $currentPage === 'pray' && $featureFlags['enable-pray']}
        <PagePray />
      {:else if $currentPage === 'give' && $featureFlags['enable-give']}
        <PageGive />
      {:else if $currentPage === 'settings' && !$isGuest}
        <PageYou />
      {:else if $isGuest}
        <PageExplore />
      {:else}
        <PageHome />
      {/if}
    {/if}
  </div>

  {#if !$parishWebsiteId}
    <BottomNav />
  {/if}

  <!-- Optional sign-in overlay (guests can open it from the You page) -->
  <LoginGuard />

  <!-- Modals -->
  <ParishPicker />
  <GiveConfirm />
{/if}

<style>
  :global(body) {
    margin: 0; font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg-warm); -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  :global(#app) {
    margin: 0 auto; background: var(--bg);
    min-height: 100vh; display: flex;
  }
  .page-scroll {
    -webkit-overflow-scrolling: touch;
  }
  :global(#app.website-mode) {
    max-width: none !important;
    border: none !important;
    box-shadow: none !important;
  }
  :global(#app.website-mode .bottom-nav) {
    display: none !important;
  }
  :global(#app.website-mode .page-scroll) {
    max-width: none !important;
    margin: 0 !important;
  }
  
  .app-loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: var(--bg-warm);
    width: 100%;
  }
  .app-loading-logo {
    font-size: 48px;
    margin-bottom: 16px;
    animation: bounce 2s infinite ease-in-out;
  }
  .app-loading-title {
    font-family: 'Cinzel', serif;
    font-size: 24px;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 24px;
  }
  .loading-spinner {
    width: 28px;
    height: 28px;
    border: 3px solid rgba(212, 160, 84, 0.2);
    border-radius: 50%;
    border-top-color: var(--accent-gold);
    animation: spin 0.8s linear infinite;
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
