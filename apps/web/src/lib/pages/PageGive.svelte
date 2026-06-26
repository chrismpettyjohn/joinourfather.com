<script lang="ts">
  import { showDetail, hideDetail, selectGiveParish, selectAmount, handleGiveClick } from '../stores';
</script>

<div class="app-page active">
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
  <div class="parish-tab active" data-parish="st-marys" onclick={() => selectGiveParish('st-marys')}>
    <div class="tab-name">St. Mary's</div>
    <div class="tab-detail">Home · $50/mo</div>
  </div>
  <div class="parish-tab" data-parish="st-josephs" onclick={() => selectGiveParish('st-josephs')}>
    <div class="tab-name">St. Joseph's</div>
    <div class="tab-detail">Adoration · $25/mo</div>
  </div>
  <div class="parish-tab" data-parish="cathedral" onclick={() => selectGiveParish('cathedral')}>
    <div class="tab-name">Cathedral</div>
    <div class="tab-detail">No recurring</div>
  </div>
</div>

<!-- Quick Give card -->
<div class="card card-padded" style="margin-top: 12px; margin-bottom: 12px;">
    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
      <div style="width: 36px; height: 36px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white;">⛪</div>
      <div style="flex: 1;">
        <div style="font-weight: 600; font-size: 15px;">St. Mary's Catholic Church</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Monthly: $50 · Next: Jul 8</div>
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
    .amount-btn {
      padding: 16px 8px;
      font-size: 20px;
    }
  }

  @media (min-width: 1024px) {
    .amount-grid {
      gap: 12px;
    }
    .amount-btn {
      padding: 18px 12px;
      font-size: 22px;
    }
  }
</style>
    </div>
    <div class="amount-grid">
      <div class="amount-btn selected" data-amount="50" onclick={() => selectAmount(50)}>$50</div>
      <div class="amount-btn" data-amount="25" onclick={() => selectAmount(25)}>$25</div>
      <div class="amount-btn" data-amount="100" onclick={() => selectAmount(100)}>$100</div>
      <div class="amount-btn" data-amount="0" onclick={() => selectAmount(0)}>Other</div>
    </div>
    <button class="btn btn-gold" style="width: 100%; padding: 14px; font-size: 16px; border-radius: 12px; font-weight: 700; min-height: 44px;" onclick={() => handleGiveClick()}><span id="give-btn-text">✦ Give $50 Now</span></button>
</div>

<!-- Recent Giving -->
<div class="section-header">
  <h2>Recent Giving</h2>
  <span class="see-all" onclick={() => showDetail('payment')} style="cursor:pointer">History</span>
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
  <button class="btn btn-outline" style="width: 100%; font-size: 13px;" onclick={() => alert('Tax receipt sent to sarah@example.com')}>📄 Download Tax Receipt</button>
</div>
</div>
