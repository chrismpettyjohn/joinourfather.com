import type { PrayerWire } from '@ourfather/types';

import { useRef, useState, useEffect, type ChangeEvent } from 'react';
import {
  Cell,
  Alert,
  Badge,
  Prose,
  Stack,
  Toggle,
  Button,
  Segmented,
  EmptyState,
  ListSection,
} from '@ex-operato/design-kit';

import { renderMarkdown } from '../markdown';
import { DetailPage, EmojiTile } from '../components/ui';
import {
  useApp,
  hideDetail,
  loadPrayers,
  createPrayer,
  deletePrayer,
  updatePrayer,
  useIsGlobalAdmin,
} from '../state';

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

const VIEWS = [
  { value: 'edit', label: '✏️ Edit' },
  { value: 'preview', label: '👁 Preview' },
] as const;

const BLANK: Draft = {
  slug: '',
  name: '',
  subtitle: '',
  icon: '🙏',
  category: 'traditional',
  duration: '1 min',
  body: '',
  sortOrder: 0,
  isPublished: false,
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const describe = (err: unknown) => (err instanceof Error ? err.message : String(err));

export default function PrayerAdminDetail() {
  const prayers = useApp((s) => s.prayers);
  const prayersLoading = useApp((s) => s.prayersLoading);
  const isGlobalAdmin = useIsGlobalAdmin();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>({ ...BLANK });
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Read after an await, where the render's own value may be stale.
  const editing = useRef<string | null>(null);
  useEffect(() => {
    editing.current = editingId;
  }, [editingId]);

  const isEditing = isCreating || editingId !== null;
  const patch = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));

  /** A text input bound to one field of the draft. */
  const text = (key: 'slug' | 'name' | 'subtitle' | 'icon' | 'category' | 'duration') => ({
    value: draft[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => patch({ [key]: e.currentTarget.value }),
  });

  function startCreate() {
    setDraft({ ...BLANK, sortOrder: (prayers.length + 1) * 10 });
    setEditingId(null);
    setIsCreating(true);
    setView('edit');
    setError(null);
  }

  function startEdit(prayer: PrayerWire) {
    setDraft({
      slug: prayer.slug,
      name: prayer.name,
      subtitle: prayer.subtitle,
      icon: prayer.icon,
      category: prayer.category,
      duration: prayer.duration,
      body: prayer.body,
      sortOrder: prayer.sortOrder,
      isPublished: prayer.isPublished,
    });
    setEditingId(prayer.id);
    setIsCreating(false);
    setView('edit');
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setIsCreating(false);
    setError(null);
  }

  async function save() {
    setError(null);
    const d = draft;
    if (!d.name.trim()) return setError('Name is required.');
    if (!d.body.trim()) return setError('Prayer text is required.');
    const slug = d.slug.trim() || slugify(d.name);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return setError('Slug must be lowercase words separated by single hyphens.');
    }

    setSaving(true);
    try {
      const payload = { ...d, slug };
      const id = editingId;
      if (id) await updatePrayer(id, payload);
      else await createPrayer(payload);
      cancelEdit();
    } catch (err) {
      setError(describe(err) || 'Failed to save prayer.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(prayer: PrayerWire) {
    if (!confirm(`Delete "${prayer.name}"? This cannot be undone.`)) return;
    try {
      await deletePrayer(prayer.id);
      if (editing.current === prayer.id) cancelEdit();
    } catch (err) {
      alert('Failed to delete prayer: ' + describe(err));
    }
  }

  const title = isCreating ? 'New Prayer' : editingId ? 'Edit Prayer' : 'Manage Prayers';

  const editor = (
    <>
      {error && <Alert tone="bad">{error}</Alert>}

      <ListSection title="Details">
        <Cell label="Name">
          <input
            className="end"
            placeholder="Our Father"
            {...text('name')}
            onChange={(e) => {
              const name = e.currentTarget.value;
              // A new prayer's slug follows its name until it is saved.
              patch(isCreating ? { name, slug: slugify(name) } : { name });
            }}
          />
        </Cell>
        <Cell label="Slug">
          <input className="end" placeholder="our-father" {...text('slug')} />
        </Cell>
        <Cell label="Subtitle">
          <input className="end" placeholder="The Lord's Prayer" {...text('subtitle')} />
        </Cell>
        <Cell label="Icon">
          <input className="end" placeholder="✝️" {...text('icon')} />
        </Cell>
        <Cell label="Category">
          <input className="end" placeholder="traditional" {...text('category')} />
        </Cell>
        <Cell label="Duration">
          <input className="end" placeholder="1 min" {...text('duration')} />
        </Cell>
        <Cell label="Sort order">
          <input
            className="end"
            type="number"
            min="0"
            value={draft.sortOrder}
            onChange={(e) => patch({ sortOrder: Number(e.currentTarget.value) || 0 })}
          />
        </Cell>
        <Cell
          title="Published"
          detail={draft.isPublished ? undefined : 'Currently a draft, hidden from members'}
          trailing={
            <Toggle
              label="Published"
              checked={draft.isPublished}
              onChange={(isPublished) => patch({ isPublished })}
            />
          }
        />
      </ListSection>
      <p className="dk-list-foot">URL: /prayer/{draft.slug || 'slug'}</p>

      <ListSection
        title="Prayer text (Markdown)"
        foot="**bold** · *italic* · ## heading · > quote · 1. list · [link](/prayer/slug)"
      >
        <div className="dk-cell">
          <Segmented
            className="of-grow"
            label="Edit or preview"
            value={view}
            options={VIEWS}
            onChange={setView}
          />
        </div>
        <div className="dk-cell of-editor">
          {view === 'preview' ? (
            <Prose className="of-prayer" html={renderMarkdown(draft.body)} />
          ) : (
            <textarea
              className="dk-field of-markdown"
              aria-label="Prayer text"
              rows={16}
              placeholder={'**Our Father, who art in heaven,**\nhallowed be thy name;'}
              value={draft.body}
              onChange={(e) => patch({ body: e.currentTarget.value })}
            />
          )}
        </div>
      </ListSection>

      <Stack gap={10}>
        <Button block disabled={saving} onClick={() => void save()}>
          {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Prayer'}
        </Button>
        <Button variant="secondary" block onClick={cancelEdit}>
          Cancel
        </Button>
      </Stack>
    </>
  );

  const list = (
    <>
      <Button block icon={<span>+</span>} onClick={startCreate}>
        New Prayer
      </Button>

      <ListSection>
        {prayersLoading ? (
          <Cell detail="Loading…" />
        ) : prayers.length === 0 ? (
          <Cell
            detail={
              <>
                No prayers yet. Create one, or run <code>bun run seed:prayers</code>.
              </>
            }
          />
        ) : (
          prayers.map((prayer) => (
            <Cell
              key={prayer.id}
              lead={<EmojiTile emoji={prayer.icon} color="var(--of-accent-gold)" />}
              title={
                <span className="of-title-row">
                  {prayer.name}
                  {!prayer.isPublished && <Badge tone="warn">Draft</Badge>}
                </span>
              }
              detail={`/${prayer.slug} · ${prayer.category} · #${prayer.sortOrder}`}
              trailing={
                <span className="of-row-actions">
                  <Button size="sm" variant="gray" onClick={() => startEdit(prayer)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => void remove(prayer)}>
                    Delete
                  </Button>
                </span>
              }
            />
          ))
        )}
        <Cell action onClick={() => void loadPrayers()}>
          ↻ Refresh
        </Cell>
      </ListSection>
    </>
  );

  return (
    <DetailPage
      id="prayer-admin"
      title={title}
      onBack={() => (isEditing ? cancelEdit() : hideDetail('prayer-admin'))}
    >
      {!isGlobalAdmin ? (
        <EmptyState
          art={<span className="of-hero-emoji">🔒</span>}
          title="Global admin access required."
        />
      ) : isEditing ? (
        editor
      ) : (
        list
      )}
    </DetailPage>
  );
}
