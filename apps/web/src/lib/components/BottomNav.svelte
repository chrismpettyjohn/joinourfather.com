<script lang="ts">
  import { currentPage, navigate, featureFlags, isGuest, showDetail } from '../stores';
  import type { PageId } from '../types';
  import { House, Compass, BookHeart, HandHeart, User, KeyRound } from 'lucide-svelte';
  import type { FeatureFlagName } from '@ourfather/types';

  // `guestHidden` tabs are removed from the nav for unauthenticated visitors.
  const tabs: { id: PageId; label: string; icon: typeof House; flag?: FeatureFlagName; guestHidden?: boolean }[] = [
    { id: 'home', label: 'Home', icon: House, guestHidden: true },
    { id: 'explore', label: 'Explore', icon: Compass, flag: 'enable-explore' },
    { id: 'pray', label: 'Pray', icon: BookHeart, flag: 'enable-pray' },
    { id: 'give', label: 'Give', icon: HandHeart, flag: 'enable-give', guestHidden: true },
    { id: 'settings', label: 'You', icon: User, guestHidden: true },
  ];

  function go(page: PageId) {
    navigate(page);
  }
</script>

<nav class="bottom-nav">
  {#each tabs as tab}
    {#if (!tab.flag || $featureFlags[tab.flag]) && !(tab.guestHidden && $isGuest)}
      <button class="nav-item" class:active={$currentPage === tab.id} onclick={() => go(tab.id)}>
        <span class="nav-icon"><svelte:component this={tab.icon} size={22} /></span>
        <span class="nav-label">{tab.label}</span>
      </button>
    {/if}
  {/each}
  <!-- Guests get a Sign In entry in place of the You tab. -->
  {#if $isGuest}
    <button class="nav-item" onclick={() => showDetail('auth')}>
      <span class="nav-icon"><KeyRound size={22} /></span>
      <span class="nav-label">Sign In</span>
    </button>
  {/if}
</nav>

<style>
  .bottom-nav {
    display: flex; background: var(--card);
    flex-shrink: 0; z-index: 100;
  }
  .nav-item {
    display: flex; align-items: center;
    border: none; background: none; cursor: pointer;
    font-family: inherit; transition: all 0.15s;
    color: var(--text-light);
  }
  .nav-item.active { color: var(--primary); }
  .nav-icon { line-height: 1; display: flex; align-items: center; }
  .nav-item:active { transform: scale(0.9); }
  .nav-item.active .nav-label { color: var(--primary); font-weight: 700; }
</style>
