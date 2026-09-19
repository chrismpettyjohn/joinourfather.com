<script lang="ts">
  import { showDetail } from '../stores';

  export let name: string = '';
  export let distance: string = '';
  export let gradient: string = '';
  export let avatar: string = '';
  export let isHome: boolean = false;
  export let detail: string = '';
  // Accepted for callers' convenience but not read yet - `const` says so.
  export const parishId: string = 'st-marys';
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<button type="button" class="card card-padded pressable" style="margin-bottom: 8px; cursor: pointer;" onclick={() => showDetail('parish')}>
  <div style="display: flex; align-items: center; gap: 10px;">
    <div style="width: 44px; height: 44px; background: linear-gradient(135deg, {gradient}); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white; flex-shrink: 0;">{avatar}</div>
    <div style="flex: 1; min-width: 0;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <div style="font-size: 15px; font-weight: 600;">{name}</div>
        {#if isHome}
          <span style="font-size: 11px; background: var(--accent-gold); color: var(--primary); padding: 1px 6px; border-radius: 8px; font-weight: 700;">HOME</span>
        {/if}
      </div>
      <div style="font-size: 13px; color: var(--text-secondary);">{distance}{detail ? ' · ' + detail : ''}</div>
    </div>
    <div style="font-size: 18px; color: var(--text-light);">›</div>
  </div>
</button>
