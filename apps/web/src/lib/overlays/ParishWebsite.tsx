import { useState, useEffect, type ReactNode, type MouseEvent } from 'react';
import {
  cx,
  Cell,
  Chip,
  Hero,
  Spec,
  Stat,
  Badge,
  Brand,
  Chips,
  Group,
  Avatar,
  Button,
  Footer,
  Navbar,
  Section,
  Scroller,
  SpecGrid,
  StatGrid,
  Container,
  ListSection,
} from '@ex-operato/design-kit';

import { EmojiTile } from '../components/ui';
import { PARISHES, SCHEDULE_EVENTS } from '../data';
import { useApp, navigate, closeParishWebsite } from '../state';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'mass', label: 'Mass Times' },
  { id: 'news', label: 'News' },
  { id: 'media', label: 'Gallery' },
  { id: 'staff', label: 'Clergy & Staff' },
  { id: 'visit', label: 'Visit Us' },
];

const unsplash = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const NEWS = [
  {
    img: unsplash('1438032005730-c779502df39b', 1200),
    alt: 'Patronal feast celebration',
    kind: 'Announcement',
    title: 'Patronal Feast: A Day of Celebration',
    excerpt:
      "Join us this Sunday for our patronal feast! Special Mass at 10:30 AM followed by a parish picnic. All are welcome to celebrate our patron saint and the community we've built together.",
    meta: 'By Father James Mitchell · Sunday, August 17, 2026',
    featured: true,
  },
  {
    img: unsplash('1504052431399-0216a1ef04f6', 800),
    alt: 'Sermon on grace',
    kind: 'Video',
    title: 'Grace in Ordinary Time',
    excerpt: "Father Michael's homily on finding God in the everyday moments of life.",
    meta: 'Fr. Michael Rodriguez · June 8, 2026',
    duration: '12:34',
  },
  {
    img: unsplash('1465495976277-4387d4b0b4c6', 800),
    alt: 'Parish picnic',
    kind: 'Photos',
    title: 'Parish Picnic 2026',
    excerpt:
      'Over 80 families joined us last weekend. A beautiful day of food, games, and fellowship.',
    meta: 'Parish Office · June 5, 2026',
  },
];

const PHOTOS = [
  { id: '1548625149-fc4a29cf7092', alt: 'Church sanctuary', feature: true },
  { id: '1507692049790-de58290a4334', alt: 'Stained glass' },
  { id: '1519681393784-d120267933ba', alt: 'Candles' },
  { id: '1473773508845-188df298d2d1', alt: 'Choir singing', wide: true },
  { id: '1492321936769-b49830bc1d1e', alt: 'Bells' },
  { id: '1531058020387-3be344556be6', alt: 'Community' },
];

const SERMONS = [
  { title: 'Grace in Ordinary Time', meta: 'Fr. Michael · June 8 · 12 min' },
  { title: 'The Call to Discipleship', meta: 'Fr. Michael · June 1 · 15 min' },
  { title: 'Trinity Sunday Reflection', meta: 'Deacon William · May 25 · 8 min' },
];

const STAFF = [
  {
    name: 'Fr. Michael Rodriguez',
    role: 'Parochial Vicar',
    bio: 'A fluent Spanish speaker, Fr. Michael leads our Hispanic ministry and young adult group.',
  },
  {
    name: 'Deacon William Chen',
    role: 'Permanent Deacon',
    bio: 'Ordained in 2020, Deacon William oversees baptism preparation and marriage ministry.',
  },
  {
    name: 'Sarah Kowalski',
    role: 'Parish Secretary',
    bio: 'The friendly voice at our office. Sarah handles registrations and scheduling.',
  },
];

const SOCIAL = [
  { name: 'Instagram', emoji: '📸', color: '#E1306C' },
  { name: 'Facebook', emoji: '📘', color: '#1877F2' },
  { name: 'YouTube', emoji: '▶️', color: '#FF0000' },
  { name: 'Flocknote', emoji: '✉️', color: 'var(--of-primary)' },
];

const DIRECTIONS = 'https://www.openstreetmap.org/?mlat=41.68&mlon=-86.25#map=16/41.68/-86.25';

/** A section heading with its small eyebrow line above it. */
const heading = (eyebrow: string, title: ReactNode) => (
  <>
    <span className="of-eyebrow">{eyebrow}</span>
    {title}
  </>
);

/** A parish's public website, rendered with design-kit's site components. */
export default function ParishWebsite() {
  const selectedParish = useApp((s) => s.selectedParish);
  const parish = PARISHES[selectedParish] ?? PARISHES['st-marys']!;
  const [activeSection, setActiveSection] = useState('about');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  function jumpTo(e: MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function leaveFor(page: 'home' | 'give') {
    closeParishWebsite();
    setTimeout(() => navigate(page), 0);
  }

  return (
    <>
      <Navbar
        tone="blur"
        brand={
          <>
            <button
              type="button"
              className="of-nav-back"
              onClick={closeParishWebsite}
              title="Back to app"
            >
              ←
            </button>
            <Brand name={parish.name} mark={<span className="of-brand-mark">⛪</span>} />
          </>
        }
      >
        <nav className="of-site-links" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={activeSection === s.id ? 'true' : undefined}
              onClick={(e) => jumpTo(e, s.id)}
            >
              {s.label}
            </a>
          ))}
        </nav>
        <Button size="sm" variant="secondary">
          ✦ Follow
        </Button>
        <Button size="sm" onClick={() => leaveFor('give')}>
          ✦ Give
        </Button>
      </Navbar>

      {/* On a phone the section links scroll sideways under the bar. */}
      <Scroller className="of-chips of-site-chips" role="navigation" label="Sections">
        {SECTIONS.map((s) => (
          <Chip
            key={s.id}
            pressed={activeSection === s.id}
            onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' })}
          >
            {s.label}
          </Chip>
        ))}
        <Chip onClick={closeParishWebsite}>← App</Chip>
      </Scroller>

      <div className="of-site-cover">
        <img src={unsplash('1560762484-813fc97650a0', 1600)} alt={parish.name} />
      </div>

      <Container className="of-site">
        <Hero
          eyebrow={`${parish.distance} · Catholic · ${parish.founded}`}
          title={parish.name}
          lede="A welcoming community of faith, hope, and love."
          actions={
            <>
              <Button size="lg" onClick={() => leaveFor('give')}>
                ✦ Give Now
              </Button>
              <Button
                size="lg"
                variant="secondary"
                href={DIRECTIONS}
                target="_blank"
                rel="noopener"
              >
                🧭 Get directions
              </Button>
            </>
          }
        />

        <StatGrid columns={4}>
          <Stat icon={<span className="of-emoji">✝️</span>} value="5:30 PM" label="Next Mass" />
          <Stat
            icon={<span className="of-emoji">📍</span>}
            value={parish.distance}
            label="Address"
          />
          <Stat icon={<span className="of-emoji">📞</span>} value="(555) 123-4567" label="Phone" />
          <Stat
            icon={<span className="of-emoji">👥</span>}
            value={parish.followers}
            label="Followers"
          />
        </StatGrid>

        <Section
          id="about"
          heading={heading('Welcome', `About ${parish.name}`)}
          lede={parish.about}
        >
          <StatGrid columns={4}>
            <Stat value="1852" label="Founded" />
            <Stat value={parish.followers} label="Followers" />
            <Stat value={parish.served} label="Served yearly" />
            <Stat value="3.4K" label="Weekly attendees" />
          </StatGrid>
          <p className="of-eyebrow">What we offer</p>
          <Chips items={parish.tags} />
        </Section>

        <Section
          id="mass"
          heading={heading('Worship', 'Mass Times & Schedule')}
          aside={
            <a href="#visit" onClick={(e) => jumpTo(e, 'visit')}>
              Confession & Adoration ›
            </a>
          }
        >
          <div className="of-site-columns">
            <ListSection title="Today · Friday, June 12, 2026">
              {SCHEDULE_EVENTS.daily.map((ev) => (
                <Cell
                  key={`${ev.time}-${ev.title}`}
                  lead={<EmojiTile emoji={ev.icon} color={ev.gradient} />}
                  title={ev.title}
                  detail={ev.time}
                  value={ev.upcoming ? <Badge tone="warn">Upcoming</Badge> : undefined}
                />
              ))}
            </ListSection>
            <ListSection title="This Week · June 7 – 13, 2026">
              {SCHEDULE_EVENTS.weekly.map((day) => (
                <Cell
                  key={day.name}
                  className={day.today ? 'of-today' : undefined}
                  title={day.name}
                  trailing={
                    <span className="of-week-events">
                      {day.events.map((e) => (
                        <span key={`${e.type}-${e.time}`} className="dk-chip">
                          {e.icon} {e.time}
                        </span>
                      ))}
                    </span>
                  }
                />
              ))}
            </ListSection>
          </div>
        </Section>

        <Section
          id="news"
          heading={heading('From the parish', 'Latest News & Updates')}
          aside={<span className="dk-meta">View all 24 posts ›</span>}
        >
          <div className="of-news">
            {NEWS.map((n) => (
              <article
                key={n.title}
                className={cx('dk-group of-news-card', n.featured && 'featured')}
              >
                <div className="of-news-image">
                  <img src={n.img} alt={n.alt} loading="lazy" />
                  {n.duration && <span className="of-media-duration">▶ {n.duration}</span>}
                </div>
                <div className="of-news-body">
                  <Badge tone="info">{n.kind}</Badge>
                  <h3>{n.title}</h3>
                  <p>{n.excerpt}</p>
                  <span className="dk-meta">{n.meta}</span>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="media"
          heading={heading('Life together', 'Photos & Media')}
          aside={<span className="dk-meta">View gallery ›</span>}
        >
          <div className="of-site-columns">
            <div className="of-photos">
              {PHOTOS.map((p) => (
                <img
                  key={p.id}
                  className={cx(p.feature && 'feature', p.wide && 'wide') || undefined}
                  src={unsplash(p.id, p.feature || p.wide ? 900 : 600)}
                  alt={p.alt}
                  loading="lazy"
                />
              ))}
            </div>
            <ListSection title="Recent Sermons" foot="View all sermons ›">
              {SERMONS.map((s) => (
                <Cell
                  key={s.title}
                  lead={<EmojiTile emoji="▶" round />}
                  title={s.title}
                  detail={s.meta}
                  onClick={() => alert('Playing sermon...')}
                />
              ))}
            </ListSection>
          </div>
        </Section>

        <Section id="staff" heading={heading('Our people', 'Clergy & Staff')}>
          <ListSection>
            <Cell
              lead={<Avatar name="Fr. James Mitchell" size={56} />}
              label="Pastor"
              title="Fr. James Mitchell"
              detail={`Fr. James has served as pastor of ${parish.name} since 2019. He was ordained in 2005 and previously served at St. Patrick's Cathedral and Our Lady of Grace Parish.`}
              stack
            />
            <Cell action href="mailto:parish@stmarys.org">
              ✉ Email
            </Cell>
            <Cell action href="tel:5551234567">
              📞 Call
            </Cell>
          </ListSection>
          <ListSection>
            {STAFF.map((s) => (
              <Cell
                key={s.name}
                lead={<Avatar name={s.name} size={44} />}
                label={s.role}
                title={s.name}
                detail={s.bio}
                stack
              />
            ))}
          </ListSection>
        </Section>

        <Section id="visit" heading={heading('Come see us', 'Visit & Connect')}>
          <div className="of-site-columns">
            <div>
              <Group className="of-site-map">
                <iframe
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-86.28,41.66,-86.22,41.70&layer=mapnik"
                  title={`Map to ${parish.name}`}
                  loading="lazy"
                />
              </Group>
              <SpecGrid>
                <Spec term="📍 Address" description={parish.address ?? '123 Main St, Downtown'} />
                <Spec term="📞 Phone" description="(555) 123-4567" />
                <Spec term="🕐 Office Hours" description="Mon–Fri 9–4 · Sat 5pm Mass" />
                <Spec term="✉️ Email" description="parish@stmarys.org" />
              </SpecGrid>
            </div>
            <div>
              <Group className="of-give-cta">
                <span className="of-eyebrow">Support our mission</span>
                <h3>Give to {parish.name}</h3>
                <p>
                  Your generosity sustains our ministries, our music, our outreach to those in need,
                  and the care of our historic building.
                </p>
                <Button onClick={() => leaveFor('give')}>✦ Give Now</Button>
              </Group>
              <p className="of-eyebrow">Follow us</p>
              <div className="of-social">
                {SOCIAL.map((s) => (
                  <span key={s.name} title={s.name}>
                    <EmojiTile emoji={s.emoji} color={s.color} size={40} />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Section>
      </Container>

      <Footer
        start={`© 2026 ${parish.name}. Part of the Archdiocese.`}
        links={SECTIONS.map((s) => ({ label: s.label, href: `#${s.id}` }))}
      >
        <Button variant="plain" onClick={() => leaveFor('home')}>
          Switch to app view →
        </Button>
      </Footer>
    </>
  );
}
