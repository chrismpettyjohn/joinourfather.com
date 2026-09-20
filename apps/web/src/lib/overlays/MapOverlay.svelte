<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate } from '../stores';
</script>

{#if $activeDetail === 'map'}
<div class="detail-overlay" id="detail-map">
  <div class="detail-header" style="position: absolute; top: 0; left: 0; right: 0; z-index: 10; background: transparent;">
    <button class="back-btn" onclick={() => hideDetail('map')} style="background: rgba(0,0,0,0.3); color: white; border: none;">←</button>
    <div class="detail-title" style="color: white;">Map</div>
    <button type="button" class="pressable" style="margin-left: auto; font-size: 16px; color: rgba(255,255,255,0.8); cursor: pointer; padding: 8px;" onclick={() => alert('Search nearby parishes...')}>🔍</button>
  </div>
  <div style="flex: 1; position: relative; overflow: hidden;">

    <iframe title="Map of nearby parishes" id="map-frame" src="https://www.openstreetmap.org/export/embed.html?bbox=-86.28,41.66,-86.22,41.70&amp;layer=mapnik" style="width:100%; height:100%; border:0; position:absolute; top:0; left:0;" onload={() => { const el = document.getElementById('map-loading'); if (el) el.style.display='none'; }}></iframe>

    <!-- Loading overlay -->
    <div id="map-loading" style="position: absolute; inset: 0; background: var(--bg-warm); display: flex; align-items: center; justify-content: center; flex-direction: column; color: var(--text-light); font-size: 13px; z-index: 1;">
      <div style="font-size: 24px; margin-bottom: 6px;">🗺️</div>
      <div>Loading map...</div>
    </div>

    <!-- Locate button -->
    <button type="button" class="pressable" onclick={() => { const el = document.getElementById('map-loading'); if (el) el.style.display='none'; }} style="position: absolute; bottom: 24px; right: 16px; width: 44px; height: 44px; background: var(--card); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.15); z-index: 10;">📍</button>
    <!-- Bottom card -->
    <div style="position: absolute; bottom: 0; left: 0; right: 0; background: var(--card); border-radius: 16px 16px 0 0; padding: 16px; box-shadow: 0 -4px 20px rgba(0,0,0,0.08); z-index: 10;">
      <div style="display: flex; gap: 10px; align-items: center;">
        <div style="width: 40px; height: 40px; background: var(--primary); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white;">⛪</div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 600; color: var(--text);">St. Mary's Catholic Church</div>
          <div style="font-size: 12px; color: var(--text-secondary);">0.3 mi · 5 Masses/week</div>
        </div>
        <button class="btn btn-gold btn-sm" style="padding: 6px 14px; font-size: 12px;" onclick={() => showDetail('parish')}>View</button>
      </div>
      <div style="display: flex; gap: 16px; margin-top: 10px; font-size: 12px; color: var(--text-secondary);">
        <span>✝️ Mass in session</span>
        <span>🕊️ Confession 3–4 PM</span>
      </div>
    </div>
  </div>
</div>
{/if}
