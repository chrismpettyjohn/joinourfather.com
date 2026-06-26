<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal, selectedGiveAmount, selectedGiveParish } from '../stores';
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
      <div style="font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: white;">Welcome to Parish Haven</div>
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
    <div class="card card-padded" id="parish-st-marys" onclick={() => selectOnboardingParish(this)} style="display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all 0.2s; border: 2px solid transparent;">
      <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text);">St. Mary's Catholic Church</div>
        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 1px;">0.3 mi · Downtown</div>
      </div>
      <div style="width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--border); flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" class="parish-radio"></div>
    </div>

    <div class="card card-padded" id="parish-st-josephs" onclick={() => selectOnboardingParish(this)} style="display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all 0.2s; border: 2px solid transparent;">
      <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text);">St. Joseph's Chapel</div>
        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 1px;">1.2 mi · East side</div>
      </div>
      <div style="width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--border); flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" class="parish-radio"></div>
    </div>

    <div class="card card-padded" id="parish-cathedral" onclick={() => selectOnboardingParish(this)} style="display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all 0.2s; border: 2px solid transparent;">
      <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #059669, #34D399); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">⛪</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text);">Cathedral of St. Patrick</div>
        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 1px;">2.1 mi · Midtown</div>
      </div>
      <div style="width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--border); flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" class="parish-radio"></div>
    </div>
  </div>

  <!-- Can't find your parish? -->
  <div style="text-align: center; padding: 12px 16px 0;">
    <a style="font-size: 14px; color: var(--accent-gold); font-weight: 500; text-decoration: none; cursor: pointer;" onclick={() => showDetail('claim')}>Can't find your parish?</a>
  </div>

  <!-- Continue button (pinned to bottom) -->
  <div style="margin-top: auto; padding: 16px;">
    <button class="btn btn-gold btn-block" style="font-size: 16px; padding: 14px 24px;" onclick={() => { hideDetail('onboarding'); navigate('home'); }}>Continue to Parish Haven</button>
  </div>
</div>
</div>
{/if}
