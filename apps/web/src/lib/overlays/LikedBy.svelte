<script lang="ts">
  import { activeDetail, hideDetail, likedByNames } from '../stores';

  function goBack() {
    hideDetail('liked-by');
  }
</script>

{#if $activeDetail === 'liked-by'}
  <div style="background:var(--card);padding:16px;border-radius:12px;margin:16px;box-shadow:var(--shadow);">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <div style="font-weight:700;font-size:17px;color:var(--primary);">Liked by {$likedByNames.length}</div>
      <button onclick={goBack} style="width:36px;height:36px;border-radius:50%;border:none;background:var(--bg);cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;color:var(--text-light);">✕</button>
    </div>
    {#each $likedByNames as name}
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;">
        <div style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#1B1464,#D4A054);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;flex-shrink:0;">
          {name.split(' ').map(n => n[0]).join('')}
        </div>
        <div style="font-weight:600;font-size:14px;color:var(--text);">{name}</div>
      </div>
    {/each}
  </div>
{/if}

<style>
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
</style>
