<script lang="ts">
  // Line icons for the parish service filters, drawn with `currentColor` so they
  // inherit the surrounding text/pill colour. No emoji.
  export let name: 'Mass' | 'Confession' | 'Adoration';
  export let size: number = 15;
</script>

{#if name === 'Mass'}
  <!-- Chalice -->
  <svg
    class="svc-ico"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M6.5 4h11" />
    <path d="M7.5 4c.3 4 2 6.5 4.5 6.5S16.2 8 16.5 4" />
    <path d="M12 10.5V18" />
    <path d="M8.5 18h7" />
  </svg>
{:else if name === 'Confession'}
  <!-- Speech bubble with a cross (reconciliation) -->
  <svg
    class="svc-ico"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M5 5.5h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-8l-4 3v-3H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" />
    <path d="M12 8v4M10 10h4" />
  </svg>
{:else}
  <!-- Monstrance (sunburst on a stand) -->
  <svg
    class="svc-ico"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="8.5" r="2.5" />
    <path d="M12 5.2V3.7 M15.3 8.5H16.8 M8.7 8.5H7.2 M14.3 6.2l1.1-1.1 M9.7 6.2 8.6 5.1 M14.3 10.8l1.1 1.1 M9.7 10.8 8.6 11.9" />
    <path d="M12 11v7 M9 19h6" />
  </svg>
{/if}

<style>
  svg {
    display: block;
    flex-shrink: 0;
  }
</style>
