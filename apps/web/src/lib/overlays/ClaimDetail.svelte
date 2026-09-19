<script lang="ts">
  import { activeDetail, hideDetail, showDetail } from '../stores';

  // The submit handler reached for the deprecated global `event` and rewrote the
  // button's own text and colour through it. `event` is not in scope in a module,
  // so this was a TypeError waiting on the first click.
  let submitted = $state(false);
</script>

{#if $activeDetail === 'claim'}
<div class="detail-overlay" id="detail-claim">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('claim')}>←</button>
  <div class="detail-title">Claim Your Parish</div>
</div>
<div class="detail-body">
  <div style="background: linear-gradient(180deg, var(--primary) 0%, #2D2378 100%); padding: 32px 20px 28px; display: flex; flex-direction: column; align-items: center; text-align: center; position: relative; overflow: hidden;">
    <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: radial-gradient(ellipse at 50% 30%, rgba(212,160,84,0.12) 0%, transparent 50%); pointer-events: none;"></div>
    <div style="font-size: 48px; position: relative; z-index: 1;">🏛️</div>
    <div style="font-weight: 600; font-size: 18px; color: white; margin-top: 10px; position: relative; z-index: 1;">Are you a pastor or parish administrator?</div>
    <div style="font-size: 14px; color: rgba(255,255,255,0.8); margin-top: 6px; position: relative; z-index: 1; line-height: 1.5;">Claim your parish page to update schedules, post announcements, and connect with your community.</div>
  </div>

  <div style="padding: 16px 16px 0;">
    <div class="card card-padded" style="margin: 0 0 10px;">
      <div style="display: flex; align-items: flex-start; gap: 14px;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--secondary)); color: white; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0;">1</div>
        <div style="flex: 1;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">Find your parish</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Search for your parish in our directory. If it's not listed, you can add it.</div>
          <div style="margin-top: 10px; display: flex; align-items: center; background: #F3F4F6; border-radius: 10px; padding: 10px 12px;">
            <span style="margin-right: 8px; color: var(--text-secondary); font-size: 14px;">🔍</span>
            <span style="font-size: 14px; color: var(--text-light);">Search parishes...</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-padded" style="margin: 0 0 10px;">
      <div style="display: flex; align-items: flex-start; gap: 14px;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--secondary)); color: white; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0;">2</div>
        <div style="flex: 1;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">Verify your identity</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">We'll verify you're authorized to manage this parish. This usually takes 1–2 business days.</div>
        </div>
      </div>
    </div>

    <div class="card card-padded" style="margin: 0 0 10px;">
      <div style="display: flex; align-items: flex-start; gap: 14px;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--secondary)); color: white; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0;">3</div>
        <div style="flex: 1;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">Start managing</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Update Mass times, post announcements, view visitor analytics, and more.</div>
        </div>
      </div>
    </div>
  </div>

  <div style="padding: 20px 16px 0;">
    <button
      class="btn btn-gold btn-block"
      style="height: 48px; font-size: 16px; border-radius: var(--radius-sm); {submitted ? 'background: var(--success);' : ''}"
      disabled={submitted}
      onclick={() => (submitted = true)}
    >{submitted ? '✦ Request Submitted ✓' : '✦ Claim a Parish'}</button>
  </div>

  <div style="padding: 16px 16px 32px; text-align: center;">
      <button type="button" onclick={() => hideDetail('claim')} style="background: none; border: none; font-size: 13px; color: var(--text-secondary); cursor: pointer;">Already claimed? Sign in</button>
  </div>
</div>
</div>
{/if}
