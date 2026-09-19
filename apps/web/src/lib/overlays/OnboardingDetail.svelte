<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, selectParish } from '../stores';

  // Was three copy-pasted cards calling `selectOnboardingParish(this)`. `this` is
  // not the element inside an arrow function, and the helper was never imported,
  // so every click threw a ReferenceError. It also only set inline styles, which
  // meant the chosen parish was thrown away the moment Continue was pressed.
  const nearbyParishes = [
    { id: 'st-marys', name: "St. Mary's Catholic Church", detail: '0.3 mi · Downtown', gradient: 'var(--primary), var(--accent-gold)' },
    { id: 'st-josephs', name: "St. Joseph's Chapel", detail: '1.2 mi · East side', gradient: 'var(--secondary), var(--accent-blue)' },
    { id: 'cathedral', name: 'Cathedral of St. Patrick', detail: '2.1 mi · Midtown', gradient: '#059669, #34D399' },
  ];

  let chosen = $state<string | null>(null);

  function choose(parishId: string) {
    chosen = parishId;
  }

  function finish() {
    if (chosen !== null) selectParish(chosen);
    hideDetail('onboarding');
    navigate('home');
  }
</script>

{#if $activeDetail === 'onboarding'}
<div class="detail-overlay" id="detail-onboarding">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('onboarding')}>←</button>
  <div class="detail-title">Choose Home Parish</div>
</div>
<div class="detail-body" style="display: flex; flex-direction: column; min-height: 100%;">
  <!-- Onboarding hero -->
  <div style="background: linear-gradient(180deg, var(--primary) 0%, #2D2378 100%); padding: 24px 20px 20px; text-align: center; position: relative; overflow: hidden;">
    <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: radial-gradient(ellipse at 50% 40%, rgba(212,160,84,0.1) 0%, transparent 60%); pointer-events: none;"></div>
    <div style="position: relative; z-index: 1;">
      <div style="font-size: 48px; margin-bottom: 10px;">⛪</div>
      <div style="font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: white;">Welcome to Our Father</div>
      <div style="font-size: 16px; color: rgba(255,255,255,0.8); margin-top: 6px;">Which parish do you call home?</div>
    </div>
  </div>

  <!-- Search bar -->
  <div class="search-bar" style="margin: 16px 16px 8px;">
    <span class="search-bar-icon">🔍</span>
    <span class="search-bar-text">Search for your parish...</span>
  </div>

  <!-- Nearby Parishes section title -->
  <div style="padding: 12px 0 0;">
    <div class="section-title">Nearby Parishes</div>
  </div>

  <!-- Parish cards -->
  <div style="padding: 0 16px; display: flex; flex-direction: column; gap: 10px;">
    {#each nearbyParishes as parish (parish.id)}
      <button
        type="button"
        class="card card-padded"
        id="parish-{parish.id}"
        aria-pressed={chosen === parish.id}
        onclick={() => choose(parish.id)}
        style="display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; cursor: pointer; transition: all 0.2s; background: var(--card); border: 2px solid {chosen === parish.id ? 'var(--accent-gold)' : 'transparent'};"
      >
        <div style="width: 40px; height: 40px; background: linear-gradient(135deg, {parish.gradient}); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">⛪</div>
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">{parish.name}</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 1px;">{parish.detail}</div>
        </div>
        <div
          class="parish-radio"
          style="width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s; border: 2px solid {chosen === parish.id ? 'var(--accent-gold)' : 'var(--border)'}; background: {chosen === parish.id ? 'var(--accent-gold)' : 'transparent'};"
        >
          {#if chosen === parish.id}
            <div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>
          {/if}
        </div>
      </button>
    {/each}
  </div>

  <!-- Can't find your parish? -->
  <div style="text-align: center; padding: 12px 16px 0;">
    <button type="button" style="background: none; border: none; font-size: 14px; color: var(--accent-gold); font-weight: 500; cursor: pointer;" onclick={() => showDetail('claim')}>Can't find your parish?</button>
  </div>

  <!-- Continue button (pinned to bottom) -->
  <div style="margin-top: auto; padding: 16px;">
    <button class="btn btn-gold btn-block" style="font-size: 16px; padding: 14px 24px;" onclick={finish}>Continue to Our Father</button>
  </div>
</div>
</div>
{/if}
