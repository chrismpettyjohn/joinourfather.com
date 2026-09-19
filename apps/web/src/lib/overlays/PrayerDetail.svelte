<script lang="ts">
  import { activeDetail, hideDetail, showPrayer, prayers, selectedPrayer, prayersLoading } from '../stores';
  import { renderMarkdown } from '../markdown';

  const related = $derived(
    $prayers.filter((p) => p.isPublished && p.slug !== $selectedPrayer?.slug).slice(0, 3),
  );
</script>

{#if $activeDetail === 'prayer'}
<div class="detail-overlay" id="detail-prayer">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('prayer')}>←</button>
  <div class="detail-title">{$selectedPrayer ? $selectedPrayer.name : 'Prayer'}</div>
</div>
<div class="detail-body">
  {#if $selectedPrayer}
    <div class="page-hero" style="text-align: center; padding: 28px 20px 24px;">
      <div style="font-size: 48px; margin-bottom: 8px;">{$selectedPrayer.icon}</div>
      <div style="font-family: 'Cinzel', serif; font-size: 22px; font-weight: 700; color: white; margin-bottom: 4px;">{$selectedPrayer.name}</div>
      <div style="font-size: 13px; color: var(--accent-gold-light);">
        {$selectedPrayer.subtitle}{#if $selectedPrayer.subtitle && $selectedPrayer.duration} · {/if}{$selectedPrayer.duration}
      </div>
    </div>

    {#if !$selectedPrayer.isPublished}
      <div style="margin: 12px 16px 0; padding: 10px 14px; border-radius: var(--radius-sm); background: #FFF8E7; border: 1px solid var(--accent-gold); font-size: 13px; color: var(--text-secondary);">
        📝 This prayer is a draft — only global admins can see it.
      </div>
    {/if}

    <div class="card card-padded prayer-body" style="margin-top: -8px; position: relative; z-index: 2;">
      {@html renderMarkdown($selectedPrayer.body)}
    </div>

    <div style="padding: 16px 16px 0;">
      <button class="btn btn-gold btn-block" style="height: 48px; font-size: 16px; border-radius: var(--radius-sm);" onclick={(e) => { const el = e.currentTarget as HTMLElement; el.innerHTML = '🙏 Praying...'; setTimeout(() => { el.innerHTML = '🙏 Amen ✓'; el.style.background = 'var(--success)'; }, 2000); }}>🙏 &nbsp;Pray with me</button>
    </div>

    <div style="padding: 10px 16px 0;">
      <button class="btn btn-outline btn-block" style="height: 48px; border-radius: var(--radius-sm);" onclick={(e) => { const el = e.currentTarget as HTMLElement; el.innerHTML = '🔖 Saved ✓'; el.style.borderColor = 'var(--success)'; el.style.color = 'var(--success)'; }}>🔖 Save Prayer</button>
    </div>

    {#if related.length > 0}
      <div style="padding: 20px 16px 24px;">
        <div class="section-title" style="padding: 0; margin-bottom: 10px;">Related Prayers</div>
        <div class="card">
          {#each related as prayer (prayer.id)}
            <button type="button" class="schedule-item pressable" onclick={() => showPrayer(prayer.slug)} style="cursor:pointer">
              <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold), #C89530);">{prayer.icon}</div>
              <div style="flex: 1;">
                <div class="schedule-item-title">{prayer.name}</div>
                <div class="schedule-item-detail">{prayer.subtitle}{#if prayer.subtitle && prayer.duration} · {/if}{prayer.duration}</div>
              </div>
              <div class="schedule-item-time">›</div>
            </button>
          {/each}
        </div>
      </div>
    {/if}
  {:else if $prayersLoading}
    <div style="padding: 40px 16px; text-align: center; color: var(--text-secondary);">Loading prayer…</div>
  {:else}
    <div style="padding: 40px 16px; text-align: center; color: var(--text-secondary);">
      <div style="font-size: 32px; margin-bottom: 8px;">🙏</div>
      Prayer not found.
    </div>
  {/if}
</div>
  </div>
{/if}

<style>
  .prayer-body :global(p) {
    font-size: 16px;
    line-height: 2.0;
    text-align: center;
    color: var(--text);
    margin: 0 0 16px;
  }
  .prayer-body :global(p:last-child) { margin-bottom: 0; }
  .prayer-body :global(strong) {
    font-family: 'Cinzel', serif;
    font-weight: 600;
  }
  .prayer-body :global(h2) {
    font-size: 15px;
    font-weight: 700;
    color: var(--primary);
    text-align: left;
    margin: 20px 0 8px;
  }
  .prayer-body :global(h2:first-child) { margin-top: 0; }
  .prayer-body :global(h3) {
    font-size: 14px;
    font-weight: 600;
    color: var(--text);
    text-align: left;
    margin: 16px 0 6px;
  }
  .prayer-body :global(ol),
  .prayer-body :global(ul) {
    text-align: left;
    font-size: 15px;
    line-height: 1.9;
    color: var(--text);
    padding-left: 22px;
    margin: 0 0 16px;
  }
  .prayer-body :global(blockquote) {
    margin: 0 0 16px;
    padding: 10px 0 10px 14px;
    border-left: 3px solid var(--accent-gold);
    text-align: left;
    font-style: italic;
    color: var(--text-secondary);
  }
  .prayer-body :global(blockquote p) { text-align: left; font-size: 15px; }
  .prayer-body :global(a) {
    color: var(--accent-gold);
    text-decoration: none;
    font-weight: 500;
  }
  .prayer-body :global(hr) {
    border: none;
    border-top: 1px solid var(--border, #E5E1D8);
    margin: 20px 0;
  }
</style>
