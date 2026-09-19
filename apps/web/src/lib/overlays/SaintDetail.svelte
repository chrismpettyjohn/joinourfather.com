<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal, selectedSaint } from '../stores';
</script>

{#if $activeDetail === 'saint'}
<div class="detail-overlay" id="detail-saint">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('saint')}>←</button>
  <div class="detail-title">{$selectedSaint ? $selectedSaint.name : 'St. Onuphrius'}</div>
</div>

<div class="detail-body">
  <div style="height: 160px; background: linear-gradient(135deg, var(--accent-gold), #C89530); display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
    <div style="position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.2) 0%, transparent 60%);"></div>
    <div style="font-size: 48px; position: relative; z-index: 1;">{$selectedSaint ? $selectedSaint.avatar : '🕯️'}</div>
    <div style="font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: var(--primary); margin-top: 8px; position: relative; z-index: 1;">{$selectedSaint ? $selectedSaint.name : 'St. Onuphrius'}</div>
    <div style="font-size: 13px; color: rgba(27,20,100,0.6); position: relative; z-index: 1;">{$selectedSaint && $selectedSaint.patronage.length > 0 ? $selectedSaint.patronage.join(' · ') : 'Hermit · Patron of Hermits'}</div>
  </div>

  <div class="card card-padded" style="margin-top: -16px; position: relative; z-index: 2;">
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 8px;">Biography</div>
    <div style="font-size: 14px; color: var(--text-secondary); line-height: 1.7;">{$selectedSaint ? $selectedSaint.biography : 'St. Onuphrius was a 4th-century hermit who lived in the Egyptian desert for 70 years. He is the patron saint of hermits and is remembered for his extreme asceticism and deep prayer life.'}</div>
  </div>

  <div style="margin: 0 16px 10px; border: 1.5px solid var(--accent-gold); border-radius: var(--radius-sm); padding: 14px 16px; background: #FFF8E7;">
    <div style="display: flex; align-items: center; gap: 10px;">
      <div style="width: 36px; height: 36px; background: linear-gradient(135deg, var(--accent-gold), #C89530); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;">📅</div>
      <div>
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: var(--accent-gold); font-weight: 600;">Feast Day</div>
        <div style="font-size: 16px; font-weight: 600; color: var(--primary);">{$selectedSaint ? $selectedSaint.feastDate : 'June 12'}</div>
      </div>
    </div>
  </div>

  <div class="card card-padded" style="margin-bottom: 10px;">
    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: var(--text-light); font-weight: 600; margin-bottom: 6px;">Patronage</div>
    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
      {#if $selectedSaint}
        {#each $selectedSaint.patronage as patron}
          <span class="chip chip-gold">🛡️ {patron}</span>
        {/each}
      {:else}
        <span class="chip chip-gold">🏔️ Hermits</span>
        <span class="chip chip-gold">🧶 Weavers</span>
      {/if}
    </div>
  </div>

  <div class="card card-padded" style="margin-bottom: 10px;">
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 10px;">Prayer</div>
    <div style="font-size: 14px; color: var(--text-secondary); line-height: 1.7; font-style: italic; margin-bottom: 14px;">"{$selectedSaint ? $selectedSaint.prayer : 'O St. Onuphrius, you who abandoned all worldly pursuits to seek God alone in the wilderness, pray for us that we may find time for silence and prayer in our busy lives. Amen.'}"</div>
    <button class="btn btn-gold btn-block" onclick={(e) => { const el = e.currentTarget as HTMLElement; el.innerHTML = '🙏 Praying...'; setTimeout(() => { el.innerHTML = '🙏 Amen ✓'; el.style.background = 'var(--success)'; }, 2000); }}>🙏 Pray This</button>
  </div>

  <div style="padding: 16px 16px 24px;">
    <div class="section-title" style="padding: 0; margin-bottom: 10px;">More Saints</div>
    <div style="display: flex; gap: 10px; overflow-x: auto; -webkit-overflow-scrolling: touch;">
      <button type="button" class="pressable-tight" style="min-width: 120px; background: var(--card); border-radius: 12px; padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showDetail('saint')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--primary), var(--secondary)); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin: 0 auto 6px;">🏜️</div>
        <div style="font-size: 13px; font-weight: 600; color: var(--text);">St. Anthony</div>
        <div style="font-size: 11px; color: var(--text-secondary);">Desert Father</div>
      </button>
      <button type="button" class="pressable-tight" style="min-width: 120px; background: var(--card); border-radius: 12px; padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showDetail('saint')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--success), #34D399); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin: 0 auto 6px;">🦜</div>
        <div style="font-size: 13px; font-weight: 600; color: var(--text);">St. Francis</div>
        <div style="font-size: 11px; color: var(--text-secondary);">Patron of Animals</div>
      </button>
      <button type="button" class="pressable-tight" style="min-width: 120px; background: var(--card); border-radius: 12px; padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showDetail('saint')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--accent-blue), var(--accent-blue-light)); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin: 0 auto 6px;">📖</div>
        <div style="font-size: 13px; font-weight: 600; color: var(--text);">St. Benedict</div>
        <div style="font-size: 11px; color: var(--text-secondary);">Patron of Monks</div>
      </button>
    </div>
  </div>
</div>
  </div>
{/if}
