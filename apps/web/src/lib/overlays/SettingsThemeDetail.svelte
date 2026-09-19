<script lang="ts">
  import { textSize, type TextSize } from '../stores';
  import SettingsSubPage from '../components/SettingsSubPage.svelte';
  import ThemeSwitcher from '../components/ThemeSwitcher.svelte';

  const textSizes: { id: TextSize; label: string; detail: string }[] = [
    { id: 'small', label: 'Small', detail: 'Easier to scan' },
    { id: 'medium', label: 'Medium', detail: 'Default' },
    { id: 'large', label: 'Large', detail: 'Easier to read' },
  ];
</script>

<SettingsSubPage id="settings-theme" title="Theme">
  <div class="settings-group">
    <div class="settings-group-label">Appearance</div>
    <div class="card card-padded">
      <ThemeSwitcher />
    </div>
    <div class="settings-group-footer">
      Royal is a rich violet theme inspired by stained glass.
    </div>
  </div>

  <div class="settings-group">
    <div class="settings-group-label">Text Size</div>
    <div class="card">
      {#each textSizes as size (size.id)}
        <button type="button" class="settings-row pressable" onclick={() => textSize.set(size.id)}>
          <div class="settings-row-label">
            {size.label}
            <div class="settings-row-sub">{size.detail}</div>
          </div>
          {#if $textSize === size.id}
            <span class="settings-check">✓</span>
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <div style="height: 24px;"></div>
</SettingsSubPage>
