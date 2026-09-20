<script lang="ts">
  import { showDetail, navigate, showPrayer, prayers, prayersLoading, isGlobalAdmin } from '../stores';

  const published = $derived($prayers.filter((p) => p.isPublished));
  const quickPrayers = $derived(published.slice(0, 4));
  const morePrayers = $derived(published.slice(4));
</script>

<div class="app-page active">
  <div class="page-hero">
    <div style="font-weight: 800; font-size: 22px; color: white; letter-spacing: -0.02em; margin-bottom: 2px;">Pray</div>
    <div style="font-size: 13px; color: var(--accent-gold-light);">Wednesday · 10th Week in Ordinary Time</div>
  </div>

  <button type="button" class="card card-padded pressable" style="cursor: pointer; margin-top: 12px;" onclick={() => showDetail('readings')}>
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
        <span style="font-size: 20px;">📖</span>
        <div style="font-size: 14px; font-weight: 600; color: var(--primary);">Today's Readings</div>
        <div style="margin-left: auto; font-size: 12px; color: var(--accent-gold); font-weight: 500;">Listen ›</div>
      </div>
      <div style="padding: 10px 0 10px 12px; margin-bottom: 8px; border-left: 3px solid var(--accent-gold);">
        <div style="font-size: 12px; color: var(--accent-gold); font-weight: 600; margin-bottom: 2px;">1ST READING</div>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">1 Kings 18:20-39</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Elijah confronts the prophets of Baal</div>
      </div>
      <div style="padding: 10px 0 10px 12px; border-left: 3px solid var(--secondary);">
        <div style="font-size: 12px; color: var(--secondary); font-weight: 600; margin-bottom: 2px;">GOSPEL</div>
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Matthew 5:17-19</div>
        <div style="font-size: 13px; color: var(--text-secondary);">"I have come not to abolish but to fulfill"</div>
      </div>
    </button>

  <div style="padding: 16px 16px 0;">
    <div style="display: flex; align-items: center; margin-bottom: 10px;">
      <div class="section-title" style="padding: 0; margin: 0;">Quick Prayers</div>
      {#if $isGlobalAdmin}
        <button class="manage-link" onclick={() => showDetail('prayer-admin')}>Manage ›</button>
      {/if}
    </div>
    {#if $prayersLoading && published.length === 0}
      <div style="padding: 20px 0; text-align: center; font-size: 13px; color: var(--text-secondary);">Loading prayers…</div>
    {:else if published.length === 0}
      <div style="padding: 20px 0; text-align: center; font-size: 13px; color: var(--text-secondary);">No prayers published yet.</div>
    {:else}
      <div class="prayer-grid">
        {#each quickPrayers as prayer (prayer.id)}
          <button type="button" class="prayer-card pressable" onclick={() => showPrayer(prayer.slug)}>
            <div class="prayer-card-icon">{prayer.icon}</div>
            <div class="prayer-card-name">{prayer.name}</div>
            <div class="prayer-card-time">{prayer.duration}</div>
          </button>
        {/each}
      </div>
    {/if}
  </div>

  <div style="padding: 16px 0 0;">
    <div class="section-title">Saint of the Day</div>
    <button type="button" class="card card-padded pressable" style="display: flex; gap: 12px; align-items: center; cursor: pointer;" onclick={() => showDetail('saint')}>
      <div style="width: 50px; height: 50px; background: var(--accent-gold); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">🕯️</div>
      <div style="flex: 1;">
        <div style="font-size: 15px; font-weight: 600; color: var(--text);">St. Onuphrius</div>
        <div style="font-size: 13px; color: var(--text-secondary);">Hermit · Patron of Hermits</div>
        <div style="font-size: 12px; color: var(--accent-gold); margin-top: 2px;">Read his story ›</div>
      </div>
    </button>
  </div>

  <div style="padding: 16px 16px 24px;">
    <div class="section-title" style="padding: 0; margin-bottom: 10px;">Explore</div>
    <div class="explore-scroll">
      {#each morePrayers as prayer (prayer.id)}
        <button type="button" class="pressable" style="min-width: 100px; background: var(--card); border-radius: var(--radius); padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showPrayer(prayer.slug)}>
          <div style="font-size: 20px; margin-bottom: 4px;">{prayer.icon}</div>
          <div style="font-size: 12px; font-weight: 500; color: var(--text);">{prayer.name}</div>
        </button>
      {/each}
      <button type="button" class="pressable" style="min-width: 100px; background: var(--card); border-radius: var(--radius); padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showDetail('curious')}>
        <div style="font-size: 20px; margin-bottom: 4px;">⛪</div>
        <div style="font-size: 12px; font-weight: 500; color: var(--text);">History</div>
      </button>
      <button type="button" class="pressable" style="min-width: 100px; background: var(--card); border-radius: var(--radius); padding: 14px 10px; box-shadow: var(--shadow); text-align: center; cursor: pointer; flex-shrink: 0;" onclick={() => showDetail('curious')}>
        <div style="font-size: 20px; margin-bottom: 4px;">📚</div>
        <div style="font-size: 12px; font-weight: 500; color: var(--text);">Catechism</div>
      </button>
    </div>
  </div>
</div>

<style>
  .prayer-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .explore-scroll {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .explore-scroll::-webkit-scrollbar { display: none; }
  .manage-link {
    margin-left: auto;
    background: transparent;
    border: none;
    font-size: 12px;
    font-weight: 500;
    color: var(--accent-gold);
    cursor: pointer;
    padding: 0;
  }

  @media (min-width: 640px) {
    .prayer-grid {
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
    }
    .explore-scroll {
      overflow-x: visible;
      flex-wrap: wrap;
    }
    .explore-scroll > * {
      min-width: calc(25% - 8px);
      flex: 1;
    }
  }

  @media (min-width: 1024px) {
    .prayer-grid {
      gap: 14px;
    }
    .prayer-card {
      padding: 20px 16px;
    }
    .explore-scroll {
      gap: 12px;
    }
    .explore-scroll > * {
      min-width: calc(25% - 9px);
    }
  }
</style>
