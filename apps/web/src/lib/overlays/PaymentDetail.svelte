<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal, selectedGiveAmount, selectedGiveParish } from '../stores';
</script>

{#if $activeDetail === 'payment'}
<div class="detail-overlay" id="detail-payment">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('payment')}>←</button>
  <div class="detail-title">Payment Methods</div>
</div>
<div class="detail-body">

  <div style="padding: 16px 0 0;">
    <div class="section-title">Saved Card</div>
  </div>
  <div class="card">
    <div class="card-padded" style="display: flex; align-items: center; gap: 12px;">
      <div style="font-size: 28px;">💳</div>
      <div style="flex: 1;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text);">Visa ending in 4242</div>
        <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">Expires 08/27</div>
        <span style="display: inline-block; margin-top: 6px; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; background: var(--success-light); color: var(--success);">Default</span>
      </div>
      <div style="display: flex; align-items: center; gap: 10px;">
        <div style="width: 22px; height: 22px; border-radius: 50%; background: var(--success-light); display: flex; align-items: center; justify-content: center; font-size: 12px; color: var(--success);">✓</div>
        <div style="font-size: 18px; color: var(--text-light);">⋮</div>
      </div>
    </div>
  </div>

  <button type="button" class="pressable" style="padding: 12px 16px; cursor: pointer;" onclick={() => alert('Card entry coming soon in a future update!')}>
    <div class="add-card-target">
      <div style="font-size: 22px; margin-bottom: 4px;">➕</div>
      <div style="font-size: 14px; font-weight: 600; color: var(--text);">Add a payment method</div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">We accept Visa, Mastercard, and American Express</div>
    </div>
  </button>

  <div style="padding: 4px 16px 0;">
    <div style="background: var(--surface-sunken); border-radius: var(--radius-xs); padding: 12px 14px; display: flex; align-items: flex-start; gap: 8px;">
      <div style="font-size: 14px; flex-shrink: 0;">🔒</div>
      <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5;">Your payment information is encrypted and secure. Our Father never stores your full card number.</div>
    </div>
  </div>

  <div style="padding: 20px 0 0;">
    <div class="section-title">Billing History</div>
  </div>
  <div class="card">
    <div class="settings-row" style="border-bottom: 1px solid var(--border);">
      <span style="font-size: 14px; flex-shrink: 0;">📅</span>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500; color: var(--text);">St. Mary's Monthly</div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 1px;">Jun 8, 2026</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">$50.00</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--success); margin-top: 1px;">Paid ✓</div>
      </div>
    </div>
    <div class="settings-row" style="border-bottom: 1px solid var(--border);">
      <span style="font-size: 14px; flex-shrink: 0;">🏗️</span>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500; color: var(--text);">St. Mary's Building Fund</div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 1px;">Jun 1, 2026</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">$100.00</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--success); margin-top: 1px;">Paid ✓</div>
      </div>
    </div>
    <div class="settings-row">
      <span style="font-size: 14px; flex-shrink: 0;">🕊️</span>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 500; color: var(--text);">St. Joseph's One-time</div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 1px;">May 3, 2026</div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">$25.00</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--success); margin-top: 1px;">Paid ✓</div>
      </div>
    </div>
  </div>

  <div style="height: 24px;"></div>
</div>
</div>
{/if}

<style>
  /* Was a pair of mouseenter/mouseleave handlers writing inline styles, which no
     keyboard user could ever trigger. */
  .add-card-target {
    border: 2px dashed var(--border);
    border-radius: var(--radius-sm);
    padding: 18px 16px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  :global(.pressable:hover) .add-card-target,
  :global(.pressable:focus-visible) .add-card-target {
    border-color: var(--accent-gold);
    background: #fff8e7;
  }
</style>
