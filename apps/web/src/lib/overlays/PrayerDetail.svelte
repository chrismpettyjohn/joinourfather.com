<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal } from '../stores';
</script>

{#if $activeDetail === 'prayer'}
<div class="detail-overlay" id="detail-prayer">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('prayer')}>←</button>
  <div class="detail-title">Our Father</div>
</div>
<div class="detail-body">
  <div class="page-hero" style="text-align: center; padding: 28px 20px 24px;">
    <div style="font-size: 48px; margin-bottom: 8px;">✝️</div>
    <div style="font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: white; margin-bottom: 4px;">Our Father</div>
    <div style="font-size: 13px; color: var(--accent-gold-light);">The Lord's Prayer · 1 min</div>
  </div>

  <div class="card card-padded" style="margin-top: -8px; position: relative; z-index: 2;">
    <p style="font-size: 16px; line-height: 2.0; text-align: center; color: var(--text);">
      <span style="font-family: 'Cinzel', serif; font-weight: 600;">Our Father, who art in heaven,</span><br>
      hallowed be thy name;<br>
      thy kingdom come,<br>
      thy will be done<br>
      on earth as it is in heaven.<br>
      <br>
      Give us this day our daily bread,<br>
      and forgive us our trespasses,<br>
      as we forgive those who trespass against us;<br>
      and lead us not into temptation,<br>
      but deliver us from evil. Amen.
    </p>
  </div>

  <div style="padding: 16px 16px 0;">
    <button class="btn btn-gold btn-block" style="height: 48px; font-size: 16px; border-radius: var(--radius-sm);" onclick={() => { const el = this as HTMLElement; el.innerHTML = '🙏 Praying...'; setTimeout(() => { el.innerHTML = '🙏 Amen ✓'; el.style.background = 'var(--success)'; }, 2000); }}>🙏 &nbsp;Pray with me</button>
  </div>

  <div style="padding: 10px 16px 0;">
    <button class="btn btn-outline btn-block" style="height: 48px; border-radius: var(--radius-sm);" onclick={() => { (this as HTMLElement).innerHTML = '🔖 Saved ✓'; (this as HTMLElement).style.borderColor = 'var(--success)'; (this as HTMLElement).style.color = 'var(--success)'; }}>🔖 Save Prayer</button>
  </div>

  <div style="padding: 20px 16px 24px;">
    <div class="section-title" style="padding: 0; margin-bottom: 10px;">Related Prayers</div>
    <div class="card">
      <div class="schedule-item" onclick={() => showDetail('prayer')} style="cursor:pointer">
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold), #C89530);">🌹</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Hail Mary</div>
          <div class="schedule-item-detail">Marian Prayer · 1 min</div>
        </div>
        <div class="schedule-item-time">›</div>
      </div>
      <div class="schedule-item" onclick={() => showDetail('prayer')} style="cursor:pointer">
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-blue), var(--secondary));">🛡️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">St. Michael Prayer</div>
          <div class="schedule-item-detail">Protection · &lt; 1 min</div>
        </div>
        <div class="schedule-item-time">›</div>
      </div>
      <div class="schedule-item" onclick={() => showDetail('prayer')} style="cursor:pointer">
        <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--primary-light));">📿</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Rosary</div>
          <div class="schedule-item-detail">Guided Meditation · 20 min</div>
        </div>
        <div class="schedule-item-time">›</div>
      </div>
    </div>
  </div>
</div>
  </div>
{/if}
