<script lang="ts">
  import type { PrayerWire } from '@ourfather/types';
  import {
    activeDetail, hideDetail, prayers, prayersLoading, isGlobalAdmin,
    createPrayer, updatePrayer, deletePrayer, loadPrayers,
  } from '../stores';
  import { renderMarkdown } from '../markdown';

  type Draft = {
    slug: string;
    name: string;
    subtitle: string;
    icon: string;
    category: string;
    duration: string;
    body: string;
    sortOrder: number;
    isPublished: boolean;
  };

  const BLANK: Draft = {
    slug: '', name: '', subtitle: '', icon: '🙏',
    category: 'traditional', duration: '1 min', body: '',
    sortOrder: 0, isPublished: false,
  };

  let editingId = $state<string | null>(null);
  let isCreating = $state(false);
  let draft = $state<Draft>({ ...BLANK });
  let showPreview = $state(false);
  let saving = $state(false);
  let error = $state<string | null>(null);

  const isEditing = $derived(isCreating || editingId !== null);

  function slugify(value: string): string {
    return value
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function startCreate() {
    draft = { ...BLANK, sortOrder: ($prayers.length + 1) * 10 };
    editingId = null;
    isCreating = true;
    showPreview = false;
    error = null;
  }

  function startEdit(prayer: PrayerWire) {
    draft = {
      slug: prayer.slug,
      name: prayer.name,
      subtitle: prayer.subtitle,
      icon: prayer.icon,
      category: prayer.category,
      duration: prayer.duration,
      body: prayer.body,
      sortOrder: prayer.sortOrder,
      isPublished: prayer.isPublished,
    };
    editingId = prayer.id;
    isCreating = false;
    showPreview = false;
    error = null;
  }

  function cancelEdit() {
    editingId = null;
    isCreating = false;
    error = null;
  }

  async function save() {
    error = null;
    if (!draft.name.trim()) {
      error = 'Name is required.';
      return;
    }
    if (!draft.body.trim()) {
      error = 'Prayer text is required.';
      return;
    }
    const slug = draft.slug.trim() || slugify(draft.name);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      error = 'Slug must be lowercase words separated by single hyphens.';
      return;
    }

    saving = true;
    try {
      const payload = { ...draft, slug };
      if (editingId) {
        await updatePrayer(editingId, payload);
      } else {
        await createPrayer(payload);
      }
      cancelEdit();
    } catch (err: any) {
      error = err?.message || 'Failed to save prayer.';
    } finally {
      saving = false;
    }
  }

  async function remove(prayer: PrayerWire) {
    if (!confirm(`Delete "${prayer.name}"? This cannot be undone.`)) return;
    try {
      await deletePrayer(prayer.id);
      if (editingId === prayer.id) cancelEdit();
    } catch (err: any) {
      alert('Failed to delete prayer: ' + (err?.message || err));
    }
  }
</script>

{#if $activeDetail === 'prayer-admin'}
<div class="detail-overlay" id="detail-prayer-admin">
  <div class="detail-header">
    <button class="back-btn" onclick={() => (isEditing ? cancelEdit() : hideDetail('prayer-admin'))}>←</button>
    <div class="detail-title">{isCreating ? 'New Prayer' : editingId ? 'Edit Prayer' : 'Manage Prayers'}</div>
  </div>

  <div class="detail-body">
    {#if !$isGlobalAdmin}
      <div style="padding: 40px 16px; text-align: center; color: var(--text-secondary);">
        <div style="font-size: 32px; margin-bottom: 8px;">🔒</div>
        Global admin access required.
      </div>
    {:else if isEditing}
      <div style="padding: 16px;">
        {#if error}
          <div style="margin-bottom: 12px; padding: 10px 14px; border-radius: var(--radius-sm); background: #FEF2F2; border: 1px solid var(--error); color: var(--error); font-size: 13px;">{error}</div>
        {/if}

        <div class="card card-padded" style="margin-bottom: 12px;">
          <label class="admin-label" for="prayer-name">Name</label>
          <input id="prayer-name" class="admin-input" bind:value={draft.name}
            oninput={() => { if (isCreating && !editingId) draft.slug = slugify(draft.name); }}
            placeholder="Our Father" />

          <label class="admin-label" for="prayer-slug">Slug</label>
          <input id="prayer-slug" class="admin-input" bind:value={draft.slug} placeholder="our-father" />
          <div class="admin-hint">URL: /prayer/{draft.slug || 'slug'}</div>

          <label class="admin-label" for="prayer-subtitle">Subtitle</label>
          <input id="prayer-subtitle" class="admin-input" bind:value={draft.subtitle} placeholder="The Lord's Prayer" />

          <div class="admin-row">
            <div style="flex: 0 0 88px;">
              <label class="admin-label" for="prayer-icon">Icon</label>
              <input id="prayer-icon" class="admin-input" bind:value={draft.icon} placeholder="✝️" />
            </div>
            <div style="flex: 1;">
              <label class="admin-label" for="prayer-category">Category</label>
              <input id="prayer-category" class="admin-input" bind:value={draft.category} placeholder="traditional" />
            </div>
          </div>

          <div class="admin-row">
            <div style="flex: 1;">
              <label class="admin-label" for="prayer-duration">Duration</label>
              <input id="prayer-duration" class="admin-input" bind:value={draft.duration} placeholder="1 min" />
            </div>
            <div style="flex: 0 0 110px;">
              <label class="admin-label" for="prayer-sort">Sort order</label>
              <input id="prayer-sort" class="admin-input" type="number" min="0" bind:value={draft.sortOrder} />
            </div>
          </div>

          <label class="admin-toggle">
            <input type="checkbox" bind:checked={draft.isPublished} />
            <span>Published{#if !draft.isPublished} — currently a draft, hidden from members{/if}</span>
          </label>
        </div>

        <div class="card card-padded">
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <div class="admin-label" style="margin: 0;">Prayer text (Markdown)</div>
            <button class="admin-tab" style="margin-left: auto;" onclick={() => (showPreview = !showPreview)}>
              {showPreview ? '✏️ Edit' : '👁 Preview'}
            </button>
          </div>

          {#if showPreview}
            <div class="admin-preview">{@html renderMarkdown(draft.body)}</div>
          {:else}
            <textarea class="admin-textarea" bind:value={draft.body} rows="16"
              placeholder={'**Our Father, who art in heaven,**\nhallowed be thy name;'}></textarea>
            <div class="admin-hint">**bold** · *italic* · ## heading · &gt; quote · 1. list · [link](/prayer/slug)</div>
          {/if}
        </div>

        <div style="padding-top: 16px;">
          <button class="btn btn-gold btn-block" style="height: 48px; border-radius: var(--radius-sm);" disabled={saving} onclick={save}>
            {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Prayer'}
          </button>
        </div>
        <div style="padding-top: 10px;">
          <button class="btn btn-outline btn-block" style="height: 48px; border-radius: var(--radius-sm);" onclick={cancelEdit}>Cancel</button>
        </div>
      </div>
    {:else}
      <div style="padding: 16px;">
        <button class="btn btn-gold btn-block" style="height: 48px; border-radius: var(--radius-sm); margin-bottom: 14px;" onclick={startCreate}>+ &nbsp;New Prayer</button>

        {#if $prayersLoading}
          <div style="padding: 24px; text-align: center; color: var(--text-secondary);">Loading…</div>
        {:else if $prayers.length === 0}
          <div style="padding: 24px; text-align: center; color: var(--text-secondary);">
            No prayers yet. Create one, or run <code>pnpm seed:prayers</code>.
          </div>
        {:else}
          <div class="card">
            {#each $prayers as prayer (prayer.id)}
              <div class="schedule-item">
                <div class="schedule-icon" style="background: linear-gradient(135deg, var(--accent-gold), #C89530);">{prayer.icon}</div>
                <div style="flex: 1; min-width: 0;">
                  <div class="schedule-item-title">
                    {prayer.name}
                    {#if !prayer.isPublished}<span class="admin-badge">Draft</span>{/if}
                  </div>
                  <div class="schedule-item-detail">/{prayer.slug} · {prayer.category} · #{prayer.sortOrder}</div>
                </div>
                <button class="admin-tab" onclick={() => startEdit(prayer)}>Edit</button>
                <button class="admin-tab admin-tab-danger" onclick={() => remove(prayer)}>Delete</button>
              </div>
            {/each}
          </div>
        {/if}

        <div style="padding-top: 14px; text-align: center;">
          <button class="admin-tab" onclick={loadPrayers}>↻ Refresh</button>
        </div>
      </div>
    {/if}
  </div>
</div>
{/if}

<style>
  .admin-label {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-light);
    font-weight: 600;
    margin: 12px 0 4px;
  }
  .admin-label:first-child { margin-top: 0; }
  .admin-input,
  .admin-textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border: 1px solid var(--border, #E5E1D8);
    border-radius: var(--radius-sm);
    background: var(--bg);
    color: var(--text);
    font-size: 15px;
    font-family: inherit;
  }
  .admin-textarea {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 14px;
    line-height: 1.7;
    resize: vertical;
  }
  .admin-input:focus,
  .admin-textarea:focus {
    outline: none;
    border-color: var(--accent-gold);
  }
  .admin-row {
    display: flex;
    gap: 10px;
  }
  .admin-hint {
    font-size: 12px;
    color: var(--text-light);
    margin-top: 4px;
  }
  .admin-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 14px;
    font-size: 13px;
    color: var(--text-secondary);
    cursor: pointer;
  }
  .admin-tab {
    background: transparent;
    border: 1px solid var(--border, #E5E1D8);
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    cursor: pointer;
    margin-left: 6px;
    flex-shrink: 0;
  }
  .admin-tab-danger {
    color: var(--error);
    border-color: var(--error);
  }
  .admin-badge {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 6px;
    border-radius: 6px;
    background: #FFF8E7;
    border: 1px solid var(--accent-gold);
    color: var(--accent-gold);
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .admin-preview {
    min-height: 200px;
    padding: 12px;
    border: 1px dashed var(--border, #E5E1D8);
    border-radius: var(--radius-sm);
    font-size: 15px;
    line-height: 1.9;
    color: var(--text);
  }
  .admin-preview :global(strong) { font-family: 'Cinzel', serif; font-weight: 600; }
  .admin-preview :global(h2) { font-size: 15px; color: var(--primary); margin: 16px 0 6px; }
  .admin-preview :global(blockquote) {
    margin: 0 0 12px;
    padding-left: 12px;
    border-left: 3px solid var(--accent-gold);
    font-style: italic;
    color: var(--text-secondary);
  }
  .admin-preview :global(a) { color: var(--accent-gold); }
</style>
