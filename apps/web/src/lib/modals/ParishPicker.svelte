<script lang="ts">
  import { activeModal, hideModal, selectedParish, navigate, closeParishPicker, selectParishAndClose } from '../stores';
</script>

{#if $activeModal === 'parish-picker'}
<div class="modal-overlay" id="parish-picker">
  <div style="background: var(--card); width: 100%; height: 100%; display: flex; flex-direction: column; animation: slideUp 0.25s ease-out;">
    
    <!-- Header -->
    <div style="padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;">
      <div style="font-weight: 700; font-size: 17px; color: var(--text);">Your Parishes</div>
      <button type="button" class="pressable-tight" style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 50%; background: var(--bg);" onclick={() => closeParishPicker()}>✕</button>
    </div>
    
    <!-- Current parish -->
    <div style="padding: 16px 20px; flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch;">
      <div style="font-size: 12px; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin-bottom: 8px;">Primary</div>
      
      <button type="button" class="parish-pick-item active-pick pressable" onclick={() => selectParishAndClose('st-marys')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
        <div style="flex: 1; min-width: 0; margin-left: 14px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">St. Mary's Catholic Church</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">0.3 mi · Downtown · 5 Masses/week</div>
        </div>
        <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--primary); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 700; flex-shrink: 0;">✓</div>
      </button>

      <div style="font-size: 12px; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin: 20px 0 8px;">Also following</div>
      
      <button type="button" class="parish-pick-item pressable" onclick={() => selectParishAndClose('st-josephs')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
        <div style="flex: 1; min-width: 0; margin-left: 14px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">St. Joseph's Chapel</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">1.2 mi · East side · 3 Masses/week</div>
        </div>
      </button>

      <button type="button" class="parish-pick-item pressable" onclick={() => selectParishAndClose('cathedral')}>
        <div style="width: 44px; height: 44px; background: linear-gradient(135deg, #059669, #34D399); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">⛪</div>
        <div style="flex: 1; min-width: 0; margin-left: 14px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--text);">Cathedral of St. Patrick</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">2.1 mi · Midtown · 7 Masses/week</div>
        </div>
      </button>

      <div style="font-size: 12px; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; margin: 20px 0 8px;">Discover more</div>
      
      <button type="button" class="parish-pick-item pressable" onclick={() => { closeParishPicker(); navigate('explore'); }} style="border: 2px dashed var(--border);">
        <div style="width: 44px; height: 44px; background: var(--bg); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;">✦</div>
        <div style="flex: 1; min-width: 0; margin-left: 14px;">
          <div style="font-size: 15px; font-weight: 600; color: var(--accent-gold);">Find more parishes</div>
          <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">Browse nearby on the map</div>
        </div>
      </button>
    </div>
  </div>
</div>
{/if}
