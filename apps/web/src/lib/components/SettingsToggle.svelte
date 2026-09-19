<script lang="ts">
  let {
    checked = $bindable(false),
    label,
    onToggle,
  }: { checked?: boolean; label: string; onToggle?: (next: boolean) => void } = $props();

  function handleClick() {
    const next = !checked;
    if (onToggle) {
      onToggle(next);
    } else {
      checked = next;
    }
  }
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  aria-label={label}
  class="settings-toggle"
  class:on={checked}
  onclick={handleClick}
>
  <span class="settings-toggle-knob"></span>
</button>
