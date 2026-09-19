<script lang="ts">
  import { onMount } from 'svelte';
  import {
    showDetail,
    hideDetail,
    selectGiveParish,
    selectAmount,
    handleGiveClick,
    handleStripeOnboard,
    selectedGiveParish,
    selectedGiveAmount
  } from '../stores';

  let status: string | null = null;
  let successAmount: string | null = null;
  let successParishId: string | null = null;

  const parishNames: Record<string, string> = {
    'st-marys': "St. Mary's Catholic Church",
    'st-josephs': "St. Joseph's Chapel",
    'cathedral': "Cathedral of St. Patrick"
  };

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    status = params.get('status');
    successAmount = params.get('amount');
    successParishId = params.get('parishId');

    // Clean URL parameters so they don't persist on page refreshes
    if (status) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  });

  function closeStatusBanner() {
    status = null;
  }
</script>

<div class="app-page active">
  <!-- Status banners from Stripe redirects -->
  {#if status === 'success'}
    <div class="status-banner success-banner">
      <div class="status-icon">✦</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 15px; margin-bottom: 2px;">Donation Successful!</div>
        <div style="font-size: 13px; opacity: 0.9;">
          Thank you for your generous gift of ${successAmount ? parseInt(successAmount) / 100 : '50.00'} to {parishNames[successParishId || ''] || 'your parish'}.
        </div>
      </div>
      <button class="status-close" onclick={closeStatusBanner}>✕</button>
    </div>
  {:else if status === 'onboard_success'}
    <div class="status-banner onboard-banner">
      <div class="status-icon">⛪</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 15px; margin-bottom: 2px;">Stripe Connected!</div>
        <div style="font-size: 13px; opacity: 0.9;">
          Your parish Stripe Express account is connected. You can now accept split-payments directly!
        </div>
      </div>
      <button class="status-close" onclick={closeStatusBanner}>✕</button>
    </div>
  {:else if status === 'onboard_refresh'}
    <div class="status-banner cancel-banner" style="background: linear-gradient(135deg, #F59E0B, #D97706);">
      <div class="status-icon">⚠️</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 15px; margin-bottom: 2px;">Onboarding Interrupted</div>
        <div style="font-size: 13px; opacity: 0.9;">
          Stripe setup was refreshed. Please try connecting your account again.
        </div>
      </div>
      <button class="status-close" onclick={closeStatusBanner}>✕</button>
    </div>
  {:else if status === 'cancel'}
    <div class="status-banner cancel-banner">
      <div class="status-icon">✕</div>
      <div style="flex: 1;">
        <div style="font-weight: 700; font-size: 15px; margin-bottom: 2px;">Donation Cancelled</div>
        <div style="font-size: 13px; opacity: 0.9;">
          The checkout process was cancelled. No charges were made.
        </div>
      </div>
      <button class="status-close" onclick={closeStatusBanner}>✕</button>
    </div>
  {/if}

  <!-- Giving stats hero -->
  <div style="background: linear-gradient(180deg, var(--primary) 0%, #2D2378 100%); padding: 20px 20px 28px; text-align: center; position: relative;">
    <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: radial-gradient(ellipse at 50% 40%, rgba(212,160,84,0.12) 0%, transparent 50%);"></div>
    <div style="position: relative; z-index: 1;">
      <div class="giving-label">Your Giving</div>
      <div class="giving-amount">$1,847</div>
      <div class="giving-sub">2 parishes · ↑ 12% from 2025</div>
    </div>
  </div>

  <!-- Parish selector -->
  <div class="parish-selector">
    <button type="button" class="parish-tab {$selectedGiveParish === 'st-marys' ? 'active' : ''} pressable" onclick={() => selectGiveParish('st-marys')}>
      <div class="tab-name">St. Mary's</div>
      <div class="tab-detail">Home · $50/mo</div>
    </button>
    <button type="button" class="parish-tab {$selectedGiveParish === 'st-josephs' ? 'active' : ''} pressable" onclick={() => selectGiveParish('st-josephs')}>
      <div class="tab-name">St. Joseph's</div>
      <div class="tab-detail">Adoration · $25/mo</div>
    </button>
    <button type="button" class="parish-tab {$selectedGiveParish === 'cathedral' ? 'active' : ''} pressable" onclick={() => selectGiveParish('cathedral')}>
      <div class="tab-name">Cathedral</div>
      <div class="tab-detail">No recurring</div>
    </button>
  </div>

  <!-- Quick Give card -->
  <div class="card card-padded" style="margin-top: 12px; margin-bottom: 12px;">
    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
      <div style="width: 36px; height: 36px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white;">⛪</div>
      <div style="flex: 1;">
        <div style="font-weight: 600; font-size: 15px;">{parishNames[$selectedGiveParish] || 'Selected Parish'}</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Direct Stripe Donation · 5% platform fee</div>
      </div>
    </div>

    <div class="amount-grid">
      <button type="button" class="amount-btn {$selectedGiveAmount === 50 ? 'selected' : ''} pressable" onclick={() => selectAmount(50)}>$50</button>
      <button type="button" class="amount-btn {$selectedGiveAmount === 25 ? 'selected' : ''} pressable" onclick={() => selectAmount(25)}>$25</button>
      <button type="button" class="amount-btn {$selectedGiveAmount === 100 ? 'selected' : ''} pressable" onclick={() => selectAmount(100)}>$100</button>
      <button type="button" class="amount-btn {$selectedGiveAmount === 0 ? 'selected' : ''} pressable" onclick={() => selectAmount(0)}>Other</button>
    </div>

    <button class="btn btn-gold" style="width: 100%; padding: 14px; font-size: 16px; border-radius: 12px; font-weight: 700; min-height: 44px;" onclick={() => handleGiveClick()}>
      <span id="give-btn-text">✦ Give {$selectedGiveAmount > 0 ? '$' + $selectedGiveAmount : 'Custom Amount'} Now</span>
    </button>

    <div style="margin-top: 16px; text-align: center; border-top: 1px dashed rgba(255,255,255,0.08); padding-top: 14px;">
      <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 8px;">Are you a parish admin? Link your parish Stripe account to receive funds.</div>
      <button class="btn btn-outline btn-sm" style="font-size: 11px; padding: 6px 12px; min-height: auto;" onclick={() => handleStripeOnboard()}>⛪ Connect Stripe Account</button>
    </div>
  </div>

  <!-- Recent Giving -->
  <div class="section-header">
    <h2>Recent Giving</h2>
    <button type="button" class="see-all pressable-inline" onclick={() => showDetail('payment')} style="cursor:pointer">History</button>
  </div>

  <!-- Giving history rows -->
  <div style="padding: 0 16px;">
    <div style="display: flex; align-items: center; gap: 10px; padding: 12px 0; border-bottom: 1px solid #F3F4F6;">
      <div style="width: 36px; height: 36px; background: #FFF8E7; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px;">✝️</div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500;">St. Mary's · Monthly</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Jun 8</div>
      </div>
      <div style="font-size: 15px; font-weight: 600; color: var(--success);">-$50</div>
    </div>
    <div style="display: flex; align-items: center; gap: 10px; padding: 12px 0; border-bottom: 1px solid #F3F4F6;">
      <div style="width: 36px; height: 36px; background: #FFF8E7; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px;">✝️</div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500;">St. Mary's · Building Fund</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Jun 1</div>
      </div>
      <div style="font-size: 15px; font-weight: 600; color: var(--success);">-$100</div>
    </div>
    <div style="display: flex; align-items: center; gap: 10px; padding: 12px 0;">
      <div style="width: 36px; height: 36px; background: #F3E8FF; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px;">⛪</div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500;">St. Joseph's · One-time</div>
        <div style="font-size: 13px; color: var(--text-secondary);">May 3</div>
      </div>
      <div style="font-size: 15px; font-weight: 600; color: var(--success);">-$25</div>
    </div>
  </div>

  <!-- Download Tax Receipt -->
  <div style="padding: 12px 16px 24px;">
    <button class="btn btn-outline" style="width: 100%; font-size: 13px;" onclick={() => alert('Tax receipt sent to your email address')}>📄 Download Tax Receipt</button>
  </div>
</div>

<style>
  .amount-grid {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  @media (min-width: 640px) {
    .amount-grid {
      gap: 10px;
    }
  }

  @media (min-width: 1024px) {
    .amount-grid {
      gap: 12px;
    }
  }

  /* Stripe Redirect Status Banners */
  .status-banner {
    margin: 16px;
    padding: 14px 16px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: white;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .success-banner {
    background: linear-gradient(135deg, #10B981, #059669);
    border: 1px solid rgba(16, 185, 129, 0.2);
  }

  .onboard-banner {
    background: linear-gradient(135deg, var(--accent-gold), #C89530);
    border: 1px solid rgba(212, 160, 84, 0.2);
    color: var(--primary);
  }

  .cancel-banner {
    background: linear-gradient(135deg, #EF4444, #DC2626);
    border: 1px solid rgba(239, 68, 68, 0.2);
  }

  .status-icon {
    font-size: 20px;
    flex-shrink: 0;
  }

  .status-close {
    background: transparent;
    border: none;
    color: currentColor;
    font-size: 16px;
    cursor: pointer;
    padding: 4px;
    opacity: 0.7;
    transition: opacity 0.2s;
  }

  .status-close:hover {
    opacity: 1;
  }

  @keyframes slideDown {
    from {
      transform: translateY(-16px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
</style>
