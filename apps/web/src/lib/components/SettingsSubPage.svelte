<script lang="ts">
  import { activeDetail, hideDetail } from '../stores';
  import type { Snippet } from 'svelte';

  let { id, title, children }: { id: string; title: string; children: Snippet } = $props();
</script>

{#if $activeDetail === id}
<div class="detail-overlay" id={`detail-${id}`}>
  <div class="detail-header settings-subpage-header">
    <button class="settings-back-btn" onclick={() => hideDetail(id)} aria-label="Back to Settings">
      <span class="settings-back-caret">‹</span>
      <span>Settings</span>
    </button>
    <div class="settings-subpage-title">{title}</div>
  </div>
  <div class="detail-body">
    {@render children()}
  </div>
</div>
{/if}
