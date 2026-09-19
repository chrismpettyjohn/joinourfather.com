<script lang="ts">
  import { activeModal, hideModal, navigate, selectedGiveParish, selectedGiveAmount } from '../stores';
</script>

{#if $activeModal === 'give-confirm'}
<div class="modal-overlay" id="modal-give-confirm">
  <div class="modal-content">
<!-- Give Confirmation Modal Content (goes inside modal-content) -->
<div class="modal-handle"></div>

<div style="text-align: center; padding: 12px 0 8px;">
  <div style="width: 64px; height: 64px; margin: 0 auto 16px; background: linear-gradient(135deg, var(--accent-gold), #C89530); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 28px; color: var(--primary); box-shadow: 0 4px 16px rgba(212,160,84,0.2);">✦</div>

  <h2 style="font-weight: 800; font-size: 22px; color: var(--primary); margin-bottom: 8px;">Thank you!</h2>

  <div style="font-weight: 800; font-size: 26px; color: var(--accent-gold); margin-bottom: 4px;">$50.00</div>

  <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 16px;">to St. Mary's Catholic Church</div>

  <div style="background: var(--bg); border-radius: 10px; padding: 12px 16px; margin-bottom: 24px;">
    <div style="font-size: 13px; color: var(--text-secondary);">Recurring: Monthly · Next: Jul 8, 2026</div>
  </div>
</div>

<button class="btn btn-gold btn-block" style="padding: 14px; font-size: 16px; border-radius: 12px; font-weight: 700; min-height: 44px;" onclick={() => { hideModal('give-confirm'); navigate('give'); }}>Done</button>

<div style="margin-top: 10px;">
  <button class="btn btn-outline btn-block" style="padding: 12px; font-size: 14px; border-radius: 10px;" onclick={() => alert('Receipt sent to sarah@example.com')}>📄 Download Receipt</button>
</div>

<div style="text-align: center; margin-top: 16px;">
  <button type="button" class="pressable-inline" onclick={(e) => { e.preventDefault(); hideModal('give-confirm'); navigate('settings'); }} style="font-size: 13px; color: var(--accent-gold); text-decoration: none; font-weight: 500;">Manage recurring gifts</button>
</div>
  </div>
</div>
{/if}
