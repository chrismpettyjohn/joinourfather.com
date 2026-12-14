import { useState } from 'react';
import {
  Cell,
  Chip,
  Stat,
  Chips,
  Badge,
  Stack,
  Button,
  StatGrid,
  CopyCell,
  Scroller,
  Accordion,
  Segmented,
  SheetHero,
  ListSection,
  MonthCalendar,
  AccordionGroup,
} from '@ex-operato/design-kit';

import { PARISHES, SCHEDULE_EVENTS } from '../data';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';
import { useApp, navigate, setParishTab, openParishWebsite } from '../state';

type EventType = 'mass' | 'confession' | 'adoration' | 'event';
type View = 'daily' | 'weekly' | 'monthly';

const TABS = [
  { value: 'schedule', label: 'Schedule' },
  { value: 'media', label: 'Media' },
  { value: 'about', label: 'About' },
] as const;
type Tab = (typeof TABS)[number]['value'];

const VIEWS = [
  { value: 'daily', label: 'Today' },
  { value: 'weekly', label: 'Week' },
  { value: 'monthly', label: 'Month' },
] as const;

const VIEW_LABEL: Record<View, string> = {
  daily: 'Friday, June 12, 2026',
  weekly: 'Week of June 7 – 13, 2026',
  monthly: 'June 2026',
};

const FILTERS: { type: EventType; label: string; color: string }[] = [
  { type: 'mass', label: '✝️ Mass', color: 'var(--of-accent-gold)' },
  { type: 'confession', label: '🕊️ Confession', color: 'var(--of-primary)' },
  { type: 'adoration', label: '🛐 Adoration', color: 'var(--of-secondary)' },
  { type: 'event', label: '🎉 Events', color: 'var(--of-success)' },
];

const COLOR = Object.fromEntries(FILTERS.map((f) => [f.type, f.color])) as Record<
  EventType,
  string
>;

// The demo's "today" - the schedule data is written around Friday, June 12.
const DEMO_TODAY = new Date(2026, 5, 12);

const MEDIA = [
  { emoji: '⛪', color: 'var(--of-primary)', label: 'Opening photo gallery...' },
  { emoji: '🌿', color: 'var(--of-success)', label: 'Opening photo gallery...' },
  { emoji: '🕯️', color: 'var(--of-accent-gold)', label: 'Opening photo gallery...' },
  { emoji: '🔔', color: 'var(--of-stained-amethyst)', label: 'Opening photo gallery...' },
  { emoji: '▶', color: '#111', label: 'Playing video...', duration: '3:24' },
  { emoji: '❤️', color: 'var(--of-error)', label: 'Opening photo gallery...' },
];

const SERMONS = [
  {
    title: 'Grace in Ordinary Time',
    detail: 'Fr. Michael · June 8, 2026 · 12 min',
    color: 'var(--of-primary)',
  },
  {
    title: 'The Call to Discipleship',
    detail: 'Fr. Michael · June 1, 2026 · 15 min',
    color: 'var(--of-accent-gold)',
  },
  {
    title: 'Trinity Sunday Reflection',
    detail: 'Deacon James · May 25, 2026 · 8 min',
    color: 'var(--of-success)',
  },
];

const CLERGY = [
  {
    id: 'james',
    name: 'Fr. James Mitchell',
    short: 'Fr. James',
    role: 'Pastor',
    color: 'var(--of-primary)',
    bio: "Fr. James has served as pastor of St. Mary's since 2019. He was ordained in 2005 and previously served at St. Patrick's Cathedral and Our Lady of Grace Parish.",
  },
  {
    id: 'michael',
    name: 'Fr. Michael Rodriguez',
    short: 'Fr. Michael',
    role: 'Parochial Vicar',
    color: 'var(--of-secondary)',
    bio: "Fr. Michael joined St. Mary's in 2023 as parochial vicar. A fluent Spanish speaker, he leads the Hispanic ministry and young adult group. Ordained in 2018.",
  },
  {
    id: 'william',
    name: 'Deacon William Chen',
    short: 'Deacon William',
    role: 'Permanent Deacon',
    color: 'var(--of-success)',
    bio: "Deacon William was ordained a permanent deacon in 2020. He oversees baptism preparation and marriage ministry, and serves at the weekend Masses. By day, he's a high school teacher.",
  },
  {
    id: 'sarah',
    name: 'Sarah Kowalski',
    short: 'Sarah',
    role: 'Parish Secretary',
    color: 'var(--of-stained-amethyst)',
    bio: 'Sarah has been the friendly voice at the parish office since 2015. She handles registrations, scheduling, and coordinates volunteer schedules. Available Mon-Fri 9 AM – 4 PM.',
  },
];

const SOCIAL = [
  { name: 'Instagram', handle: '@stmarysdowntown', emoji: '📸', color: '#E1306C' },
  { name: 'Facebook', handle: '/StMarysDowntown', emoji: '📘', color: '#1877F2' },
  { name: 'YouTube', handle: '/StMarysChurch', emoji: '▶️', color: '#FF0000' },
  { name: 'Flocknote', handle: 'Weekly emails', emoji: '✉️', color: 'var(--of-primary)' },
];

export default function ParishDetail() {
  const selectedParish = useApp((s) => s.selectedParish);
  const parishTab = useApp((s) => s.parishTab);
  const parish = PARISHES[selectedParish] ?? PARISHES['st-marys']!;
  const shortName = parish.name.replace(/ Catholic Church$/, '');

  const [following, setFollowing] = useState(false);
  const [view, setView] = useState<View>('daily');
  const [filters, setFilters] = useState<EventType[]>(FILTERS.map((f) => f.type));
  const [day, setDay] = useState(DEMO_TODAY);

  const tab: Tab = TABS.find((t) => t.value === parishTab)?.value ?? 'schedule';
  const shown = (type: string) => filters.includes(type as EventType);
  const toggleFilter = (type: EventType) =>
    setFilters((f) => (f.includes(type) ? f.filter((t) => t !== type) : [...f, type]));

  const daily = SCHEDULE_EVENTS.daily.filter((e) => shown(e.type));
  const weekly = SCHEDULE_EVENTS.weekly.filter((d) => d.events.some((e) => shown(e.type)));
  const eventsOn = (d: Date) => SCHEDULE_EVENTS.weekly[d.getDay()]?.events ?? [];
  const dots = (d: Date) => [
    ...new Set(
      eventsOn(d)
        .filter((e) => shown(e.type))
        .map((e) => COLOR[e.type as EventType]),
    ),
  ];

  const give = () => navigate('give');

  return (
    <DetailPage
      id="parish"
      title="Parish"
      narrow={false}
      action={
        <Button size="sm" variant="tinted" onClick={() => openParishWebsite(selectedParish)}>
          Open website →
        </Button>
      }
    >
      <div className="of-cover">
        <img
          src="https://images.unsplash.com/photo-1560762484-813fc97650a0?w=1200&q=80&auto=format&fit=crop"
          alt=""
        />
      </div>

      <SheetHero
        art={<EmojiTile emoji={parish.avatar} color={parish.gradient} size={88} round />}
        title={parish.name}
        sub={`${parish.distance} · Catholic · ${parish.founded}`}
      >
        <p className="dk-meta">
          {parish.followers} followers · {parish.served} served yearly
        </p>
        <Button
          size="sm"
          variant={following ? 'secondary' : 'primary'}
          onClick={() => setFollowing((v) => !v)}
        >
          {following ? '✓ Following' : '✦ Follow'}
        </Button>
      </SheetHero>

      <p className="of-lede">{parish.about}</p>

      <StatGrid columns={4} className="of-stats">
        <Stat icon={<span className="of-emoji">✝️</span>} value="5:30 PM" label="Next Mass" />
        <Stat icon={<span className="of-emoji">📍</span>} value={parish.distance} label="Address" />
        <Stat icon={<span className="of-emoji">📞</span>} value="(555) 123-4567" label="Phone" />
        <Stat
          icon={<span className="of-emoji">👥</span>}
          value={parish.followers}
          label="Followers"
        />
      </StatGrid>

      <Segmented
        className="of-tabs-segment"
        label="Parish sections"
        value={tab}
        options={TABS}
        onChange={setParishTab}
      />
      {tab === 'schedule' && (
        <>
          <ListSection title={VIEW_LABEL[view]}>
            <div className="dk-cell">
              <Segmented
                className="of-grow"
                label="Schedule view"
                value={view}
                options={VIEWS}
                onChange={setView}
              />
            </div>
            <div className="dk-cell">
              <Scroller className="of-chips" role="group" label="Show">
                {FILTERS.map((f) => (
                  <Chip key={f.type} pressed={shown(f.type)} onClick={() => toggleFilter(f.type)}>
                    {f.label}
                  </Chip>
                ))}
              </Scroller>
            </div>
            {view === 'daily' && (
              <>
                {daily.map((e) => (
                  <Cell
                    key={`${e.time}-${e.title}`}
                    lead={<EmojiTile emoji={e.icon} color={e.gradient} />}
                    title={e.title}
                    detail={e.time}
                    value={e.upcoming ? <Badge tone="warn">Upcoming</Badge> : undefined}
                  />
                ))}
              </>
            )}
            {view === 'weekly' && (
              <>
                {weekly.map((d) => (
                  <Cell
                    key={d.name}
                    className={d.today ? 'of-today' : undefined}
                    lead={
                      <EmojiTile
                        emoji={d.day}
                        size={32}
                        color={d.today ? 'var(--of-primary)' : 'var(--dk-gray)'}
                        soft={!d.today}
                      />
                    }
                    title={d.name}
                    trailing={
                      <span className="of-week-events">
                        {d.events.map((e) => (
                          <span
                            key={`${e.type}-${e.time}`}
                            className="dk-chip"
                            style={{ color: COLOR[e.type as EventType] }}
                          >
                            {e.icon} {e.time}
                          </span>
                        ))}
                      </span>
                    }
                  />
                ))}
              </>
            )}
            {view === 'monthly' && (
              <>
                <div className="dk-cell of-calendar">
                  <MonthCalendar selected={day} onSelect={setDay} dots={dots} allowFuture />
                </div>
                {eventsOn(day)
                  .filter((e) => shown(e.type))
                  .map((e) => (
                    <Cell
                      key={`${e.type}-${e.time}`}
                      lead={<EmojiTile emoji={e.icon} color={COLOR[e.type as EventType]} soft />}
                      title={e.time}
                    />
                  ))}
              </>
            )}

            <Cell action onClick={give}>
              ✦ Give to {shortName}
            </Cell>
          </ListSection>
        </>
      )}

      {tab === 'media' && (
        <>
          <div className="of-media-grid">
            {MEDIA.map((m) => (
              <button
                key={m.color}
                type="button"
                className="of-media-tile"
                style={{ background: m.color }}
                aria-label={m.label.replace('...', '')}
                onClick={() => alert(m.label)}
              >
                <span className="of-emoji">{m.emoji}</span>
                {m.duration && (
                  <>
                    <span className="of-media-duration">{m.duration}</span>
                  </>
                )}
              </button>
            ))}
          </div>

          <ListSection title="Sermons">
            {SERMONS.map((s) => (
              <Cell
                key={s.title}
                lead={<EmojiTile emoji="🎧" color={s.color} />}
                title={s.title}
                detail={s.detail}
                onClick={() => alert('Playing sermon...')}
              />
            ))}
          </ListSection>
        </>
      )}

      {tab === 'about' && (
        <>
          <ListSection title="About">
            <TextCell>{parish.about}</TextCell>
          </ListSection>

          <ListSection title="Ministries & Services">
            <div className="dk-cell">
              <Chips items={parish.tags} />
            </div>
          </ListSection>

          <ListSection title="Clergy & Staff">
            <AccordionGroup>
              {CLERGY.map((person) => (
                <Accordion
                  key={person.id}
                  label={person.name}
                  value={person.role}
                  open={person.id === 'james'}
                >
                  <TextCell>{person.bio}</TextCell>
                  <Cell action onClick={() => alert(`Emailing ${person.short}...`)}>
                    ✉️ Email
                  </Cell>
                  <Cell action onClick={() => alert('Calling parish office...')}>
                    📞 Call
                  </Cell>
                </Accordion>
              ))}
            </AccordionGroup>
          </ListSection>

          <ListSection title="Contact">
            <CopyCell label="📍 Address" value={parish.address ?? '123 Main St, Downtown'} />
            <CopyCell label="📞 Phone" value="(555) 123-4567" />
            <CopyCell label="🌐 Website" value="stmarys.org" />
          </ListSection>

          <ListSection title="Follow Us">
            {SOCIAL.map((s) => (
              <Cell
                key={s.name}
                lead={<EmojiTile emoji={s.emoji} color={s.color} />}
                title={s.name}
                detail={s.handle}
                chevron
                onClick={() => alert(`Opening ${s.name}...`)}
              />
            ))}
          </ListSection>

          <Stack gap={0}>
            <Button block onClick={give}>
              ✦ Give to {shortName}
            </Button>
          </Stack>
        </>
      )}
    </DetailPage>
  );
}
