<script lang="ts">
  import { showDetail } from '../stores';
  import SettingsSubPage from '../components/SettingsSubPage.svelte';

  type Language = 'en' | 'es' | 'la';

  const languages: { id: Language; name: string; nativeName: string; premium?: boolean }[] = [
    { id: 'en', name: 'English', nativeName: 'English' },
    { id: 'es', name: 'Spanish', nativeName: 'Español', premium: true },
    { id: 'la', name: 'Latin', nativeName: 'Latina', premium: true },
  ];

  let language = $state<Language>('en');

  function choose(lang: (typeof languages)[number]) {
    if (lang.premium) {
      showDetail('premium');
      return;
    }
    language = lang.id;
  }
</script>

<SettingsSubPage id="settings-language" title="Language">
  <div class="settings-group">
    <div class="settings-group-label">Preferred Language</div>
    <div class="card">
      {#each languages as lang (lang.id)}
        <button type="button" class="settings-row pressable" onclick={() => choose(lang)}>
          <div class="settings-row-label">
            {lang.name}
            {#if lang.nativeName !== lang.name}
              <div class="settings-row-sub">{lang.nativeName}</div>
            {/if}
          </div>
          {#if lang.premium}
            <span class="settings-badge">Premium</span>
          {:else if language === lang.id}
            <span class="settings-check">✓</span>
          {/if}
        </button>
      {/each}
    </div>
    <div class="settings-group-footer">
      Additional languages are included with Our Father Premium.
    </div>
  </div>

  <div style="height: 24px;"></div>
</SettingsSubPage>
