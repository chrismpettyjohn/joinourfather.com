<script lang="ts">
  import { activeDetail } from '../stores';

  export let id: string;
  export let title: string = '';

  function close() {
    if ($activeDetail === id) activeDetail.set(null);
  }
</script>

{#if $activeDetail === id}
  <div
    class="detail-overlay active"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    tabindex="-1"
    onclick={(e) => { if (e.target === e.currentTarget) close(); }}
    onkeydown={(e) => { if (e.key === 'Escape') close(); }}
  >
    <div class="detail-overlay-inner">
      <div class="detail-header">
        <button class="back-btn" onclick={close}>←</button>
        <div class="detail-title">{title}</div>
      </div>
      <div class="detail-body">
        <slot />
      </div>
    </div>
  </div>
{/if}

<style>
  .detail-overlay {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.3); z-index: 500;
    display: flex; animation: fadeIn 0.2s ease-out;
  }
  .detail-overlay-inner {
    background: var(--bg); width: 100%;
    display: flex; flex-direction: column;
    animation: slideRight 0.25s ease-out;
  }
  .detail-header {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 16px; background: var(--card);
    border-bottom: 1px solid var(--border); flex-shrink: 0; z-index: 10;
  }
  .detail-title { font-weight: 700; font-size: 17px; color: var(--text); }
  .back-btn {
    width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;
    border-radius: 50%; border: none; background: var(--bg); cursor: pointer;
    font-size: 18px; color: var(--text);
  }
  .detail-body { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding-top: 12px; }

  /* Desktop: keep full-screen slide-over (covers content behind it) */
  @media (min-width: 1024px) {
    .detail-overlay {
      max-width: 600px;
      animation: slideRight 0.25s ease-out;
    }
    .detail-overlay-inner {
      animation: none;
    }
    .detail-header {
      padding: 12px 20px;
    }
  }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
</style>
