<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal, selectedGiveAmount, selectedGiveParish } from '../stores';
</script>

{#if $activeDetail === 'premium'}
<div class="detail-overlay" id="detail-premium">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('premium')}>←</button>
  <div class="detail-title">Our Father Premium</div>
</div>
<div class="detail-body">
  <div style="background: linear-gradient(135deg, var(--accent-gold), #C89530); padding: 28px 20px 24px; display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; overflow: hidden; border-radius: 0 0 16px 16px;">
    <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.1) 0%, transparent 60%); pointer-events: none;"></div>
    <div style="font-size: 40px; position: relative; z-index: 1;">✦</div>
    <div style="font-weight: 700; font-size: 20px; color: white; margin-top: 8px; position: relative; z-index: 1;">Our Father Premium</div>
    <div style="font-size: 15px; color: rgba(255,255,255,0.85); margin-top: 4px; position: relative; z-index: 1;">$3.99/month</div>
  </div>

  <div style="padding: 16px 16px 0;">
    <div class="card card-padded">
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F3F4F6;">
        <span style="font-size: 20px;">✦</span>
        <div>
          <div style="font-size: 14px; font-weight: 600; color: var(--text);">Follow unlimited parishes</div>
          <div style="font-size: 12px; color: var(--text-secondary);">Free users: 1 parish</div>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F3F4F6;">
        <span style="font-size: 20px;">📥</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Offline prayers & readings</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F3F4F6;">
        <span style="font-size: 20px;">🔔</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Priority notifications for schedule changes</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F3F4F6;">
        <span style="font-size: 20px;">📊</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Year-end giving statement</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F3F4F6;">
        <span style="font-size: 20px;">🌍</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Spanish language support</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0;">
        <span style="font-size: 20px;">🛐</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Adoration tracker & reminders</div>
      </div>
    </div>
  </div>

  <div style="padding: 12px 16px 0;">
    <button class="btn btn-gold btn-block" style="height: 48px; font-size: 16px; border-radius: var(--radius-sm);" onclick={() => hideDetail('premium')}>✦ Start 7-Day Free Trial</button>
  </div>

  <div style="padding: 20px 16px 0;">
    <div class="section-title" style="padding: 0; margin-bottom: 12px;">What people are saying</div>
    <div style="background: var(--card); border-radius: var(--radius-sm); padding: 14px 16px; box-shadow: var(--shadow); margin-bottom: 10px;">
      <div style="font-size: 14px; color: var(--text); line-height: 1.5; font-style: italic;">"I follow 3 parishes daily. Premium is worth it for the schedule alone."</div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">— Maria R.</div>
    </div>
    <div style="background: var(--card); border-radius: var(--radius-sm); padding: 14px 16px; box-shadow: var(--shadow);">
      <div style="font-size: 14px; color: var(--text); line-height: 1.5; font-style: italic;">"The adoration reminders changed my prayer life."</div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">— James T.</div>
    </div>
  </div>

  <div style="padding: 20px 16px 0;">
    <div class="section-title" style="padding: 0; margin-bottom: 12px;">FAQ</div>
    <div class="card card-padded" style="margin: 0 0 8px;">
      <div style="font-size: 14px; font-weight: 600; color: var(--primary);">Can I cancel anytime?</div>
      <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Yes, cancel anytime in Settings. No questions asked.</div>
    </div>
    <div class="card card-padded" style="margin: 0;">
      <div style="font-size: 14px; font-weight: 600; color: var(--primary);">What about my free parish?</div>
      <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Your home parish is always free. Premium unlocks unlimited follows.</div>
    </div>
  </div>

  <div style="padding: 20px 16px 32px; text-align: center;">
    <button type="button" class="pressable-inline" onclick={() => { hideDetail('premium'); return false; }} style="font-size: 13px; color: var(--text-secondary); text-decoration: none;">Maybe Later</button>
  </div>
</div>
</div>
{/if}
