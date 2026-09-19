<script lang="ts">
  import { theme, type ThemeName } from '../stores';

  const options: { id: ThemeName; label: string; icon: string }[] = [
    { id: 'light', label: 'Light', icon: '☀️' },
    { id: 'dark', label: 'Dark', icon: '🌙' },
    { id: 'royal', label: 'Royal', icon: '👑' },
  ];
</script>

<div class="theme-switcher" role="radiogroup" aria-label="Theme">
  {#each options as option}
    <button
      type="button"
      class="theme-option"
      class:active={$theme === option.id}
      role="radio"
      aria-checked={$theme === option.id}
      onclick={() => theme.set(option.id)}
    >
      <span class="theme-option-icon">{option.icon}</span>
      <span class="theme-option-label">{option.label}</span>
    </button>
  {/each}
</div>

<style>
  .theme-switcher {
    display: flex;
    gap: 8px;
    padding: 4px;
    background: var(--bg-warm);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
  }
  .theme-option {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 10px 6px;
    border: 1.5px solid transparent;
    background: transparent;
    border-radius: var(--radius-xs);
    cursor: pointer;
    font-family: inherit;
    color: var(--text-secondary);
    transition: all 0.15s;
  }
  .theme-option.active {
    background: var(--card);
    border-color: var(--accent-gold);
    color: var(--primary);
    box-shadow: var(--shadow);
  }
  .theme-option:active {
    transform: scale(0.96);
  }
  .theme-option-icon {
    font-size: 20px;
    line-height: 1;
  }
  .theme-option-label {
    font-size: 12px;
    font-weight: 600;
  }
</style>
