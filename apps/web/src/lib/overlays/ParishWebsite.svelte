<script lang="ts">
  import { selectedParish, navigate, openParishPicker, closeParishWebsite } from '../stores';
  import { PARISHES, SCHEDULE_EVENTS, FEED_POSTS } from '../data';
  import { onMount } from 'svelte';

  let activeSection = 'about';

  $: parish = PARISHES[$selectedParish] || PARISHES['st-marys'];

  const sections = [
    { id: 'about', label: 'About' },
    { id: 'mass', label: 'Mass Times' },
    { id: 'news', label: 'News' },
    { id: 'media', label: 'Gallery' },
    { id: 'staff', label: 'Clergy & Staff' },
    { id: 'visit', label: 'Visit Us' },
  ];

  $: parishPosts = FEED_POSTS.filter(p => p.profileId === parish.id).slice(0, 3);

  onMount(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeSection = entry.target.id;
        }
      }
    }, { rootMargin: '-30% 0px -60% 0px' });

    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  });

  function jumpTo(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function goBack() {
    closeParishWebsite();
  }

  function goToProfile() {
    closeParishWebsite();
    setTimeout(() => {
      navigate('home');
    }, 0);
  }

  function giveNow() {
    closeParishWebsite();
    setTimeout(() => {
      navigate('give');
    }, 0);
  }
</script>

<div class="parish-web" id="detail-parish-web">
  <!-- Sticky top nav -->
  <nav class="web-nav">
    <div class="web-nav-inner">
      <button class="web-nav-back" onclick={goBack} title="Back to app">
        <span>←</span>
      </button>
      <div class="web-nav-brand">
        <div class="web-nav-brand-icon">⛪</div>
        <div class="web-nav-brand-name">{parish.name}</div>
      </div>
      <div class="web-nav-links">
        {#each sections as s}
          <a
            href="#{s.id}"
            class="web-nav-link"
            class:active={activeSection === s.id}
            onclick={(e) => { e.preventDefault(); jumpTo(s.id); }}>
            {s.label}
          </a>
        {/each}
      </div>
      <div class="web-nav-actions">
        <button class="web-nav-action web-nav-action--follow">✦ Follow</button>
        <button class="web-nav-action web-nav-action--give" onclick={giveNow}>✦ Give</button>
      </div>
    </div>
  </nav>

  <!-- Mobile bottom nav (visible only on mobile) -->
  <nav class="web-mobile-nav">
    {#each sections as s}
      <a
        href="#{s.id}"
        class="web-mobile-nav-link"
        class:active={activeSection === s.id}
        onclick={(e) => { e.preventDefault(); jumpTo(s.id); }}>
        <span class="web-mobile-nav-label">{s.label}</span>
      </a>
    {/each}
    <button class="web-mobile-nav-link web-mobile-nav-link--back" onclick={goBack}>
      <span class="web-mobile-nav-label">← App</span>
    </button>
  </nav>

  <!-- Hero -->
  <header class="web-hero">
    <div class="web-hero-bg">
      <img
        src="https://images.unsplash.com/photo-1560762484-813fc97650a0?w=1600&q=80&auto=format&fit=crop"
        alt="{parish.name}"
      />
      <div class="web-hero-overlay"></div>
    </div>
    <div class="web-hero-content">
      <div class="web-hero-text">
        <h1 class="web-hero-name">{parish.name}</h1>
        <p class="web-hero-meta">{parish.distance} · Catholic · {parish.founded}</p>
        <p class="web-hero-tagline">A welcoming community of faith, hope, and love.</p>
      </div>
      <div class="web-hero-info">
        <div class="web-hero-info-item">
          <div class="web-hero-info-icon">✝️</div>
          <div class="web-hero-info-label">Next Mass</div>
          <div class="web-hero-info-value">5:30 PM</div>
        </div>
        <div class="web-hero-info-item">
          <div class="web-hero-info-icon">📍</div>
          <div class="web-hero-info-label">Address</div>
          <div class="web-hero-info-value">0.3 mi</div>
        </div>
        <div class="web-hero-info-item">
          <div class="web-hero-info-icon">📞</div>
          <div class="web-hero-info-label">Phone</div>
          <div class="web-hero-info-value">(555) 123-4567</div>
        </div>
        <div class="web-hero-info-item">
          <div class="web-hero-info-icon">👥</div>
          <div class="web-hero-info-label">Followers</div>
          <div class="web-hero-info-value">{parish.followers}</div>
        </div>
        <a
          href="https://www.openstreetmap.org/?mlat=41.68&mlon=-86.25#map=16/41.68/-86.25"
          target="_blank"
          rel="noopener"
          class="web-hero-info-item web-hero-info-item--link"
        >
          <div class="web-hero-info-icon">🧭</div>
          <div class="web-hero-info-label">Directions</div>
          <div class="web-hero-info-value">Get there</div>
        </a>
      </div>
    </div>
  </header>

  <!-- Main content -->
  <main class="web-main">
    <!-- About -->
    <section id="about" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">Welcome</span>
        <h2 class="web-section-title">About {parish.name}</h2>
      </div>
      <div class="web-about">
        <p class="web-about-lead">{parish.about}</p>
        <div class="web-about-facts">
          <div class="web-fact">
            <div class="web-fact-value">1852</div>
            <div class="web-fact-label">Founded</div>
          </div>
          <div class="web-fact">
            <div class="web-fact-value">{parish.followers}</div>
            <div class="web-fact-label">Followers</div>
          </div>
          <div class="web-fact">
            <div class="web-fact-value">{parish.served}</div>
            <div class="web-fact-label">Served yearly</div>
          </div>
          <div class="web-fact">
            <div class="web-fact-value">3.4K</div>
            <div class="web-fact-label">Weekly attendees</div>
          </div>
        </div>
        <div class="web-about-tags">
          <span class="web-section-eyebrow">What we offer</span>
          <div class="web-tag-row">
            {#each parish.tags as tag}
              <span class="web-tag">{tag}</span>
            {/each}
          </div>
        </div>
      </div>
    </section>

    <!-- Mass Times -->
    <section id="mass" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">Worship</span>
        <h2 class="web-section-title">Mass Times & Schedule</h2>
        <a href="#visit" class="web-section-link">Confession & Adoration ›</a>
      </div>
      <div class="web-mass-layout">
        <div class="web-mass-card web-mass-card--today">
          <div class="web-mass-card-header">
            <h3>Today</h3>
            <span class="web-mass-card-date">Friday, June 12, 2026</span>
          </div>
          <div class="web-mass-list">
            {#each SCHEDULE_EVENTS.daily as ev}
              <div class="web-mass-row" data-type={ev.type}>
                <div class="web-mass-icon" style="background: linear-gradient(135deg, {ev.gradient});">{ev.icon}</div>
                <div class="web-mass-info">
                  <div class="web-mass-title">{ev.title}</div>
                  <div class="web-mass-time">
                    {ev.time}
                    {#if ev.upcoming}<span class="web-mass-upcoming">upcoming</span>{/if}
                  </div>
                </div>
              </div>
            {/each}
          </div>
        </div>

        <div class="web-mass-card web-mass-card--week">
          <div class="web-mass-card-header">
            <h3>This Week</h3>
            <span class="web-mass-card-date">June 7 – 13, 2026</span>
          </div>
          <div class="web-mass-week">
            {#each SCHEDULE_EVENTS.weekly as day}
              <div class="web-mass-day" class:today={day.today}>
                <div class="web-mass-day-letter">{day.day}</div>
                <div class="web-mass-day-name">{day.name}</div>
                <div class="web-mass-day-events">
                  {#each day.events as e}
                    <span class="web-mass-chip" data-type={e.type}>
                      {e.icon} {e.time}
                    </span>
                  {/each}
                </div>
              </div>
            {/each}
          </div>
        </div>
      </div>
    </section>

    <!-- News -->
    <section id="news" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">From the parish</span>
        <h2 class="web-section-title">Latest News & Updates</h2>
        <span class="web-section-link">View all 24 posts ›</span>
      </div>
      <div class="web-news-grid">
        <article class="web-news-card web-news-card--featured">
          <div class="web-news-image web-news-image--featured">
            <img
              src="https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1200&q=80&auto=format&fit=crop"
              alt="Patronal feast celebration"
            />
          </div>
          <div class="web-news-body">
            <span class="web-news-eyebrow">Announcement</span>
            <h3 class="web-news-headline web-news-headline--featured">Patronal Feast: A Day of Celebration</h3>
            <p class="web-news-excerpt">Join us this Sunday for our patronal feast! Special Mass at 10:30 AM followed by a parish picnic. All are welcome to celebrate our patron saint and the community we've built together.</p>
            <div class="web-news-meta">
              <span>By Father James Mitchell</span>
              <span>·</span>
              <span>Sunday, August 17, 2026</span>
            </div>
          </div>
        </article>

        <article class="web-news-card">
          <div class="web-news-image">
            <img
              src="https://images.unsplash.com/photo-1504052431399-0216a1ef04f6?w=800&q=80&auto=format&fit=crop"
              alt="Sermon on grace"
            />
            <span class="web-news-play">▶</span>
            <span class="web-news-duration">12:34</span>
          </div>
          <div class="web-news-body">
            <span class="web-news-eyebrow web-news-eyebrow--video">Video</span>
            <h3 class="web-news-headline">Grace in Ordinary Time</h3>
            <p class="web-news-excerpt">Father Michael's homily on finding God in the everyday moments of life.</p>
            <div class="web-news-meta">
              <span>Fr. Michael Rodriguez</span>
              <span>·</span>
              <span>June 8, 2026</span>
            </div>
          </div>
        </article>

        <article class="web-news-card">
          <div class="web-news-image">
            <img
              src="https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80&auto=format&fit=crop"
              alt="Parish picnic"
            />
          </div>
          <div class="web-news-body">
            <span class="web-news-eyebrow web-news-eyebrow--photo">Photos</span>
            <h3 class="web-news-headline">Parish Picnic 2026</h3>
            <p class="web-news-excerpt">Over 80 families joined us last weekend. A beautiful day of food, games, and fellowship.</p>
            <div class="web-news-meta">
              <span>Parish Office</span>
              <span>·</span>
              <span>June 5, 2026</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Media -->
    <section id="media" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">Life together</span>
        <h2 class="web-section-title">Photos & Media</h2>
        <span class="web-section-link">View gallery ›</span>
      </div>
      <div class="web-media-layout">
        <div class="web-media-grid">
          <div class="web-media-tile web-media-tile--feature">
            <img
              src="https://images.unsplash.com/photo-1548625149-fc4a29cf7092?w=900&q=80&auto=format&fit=crop"
              alt="Church sanctuary"
            />
          </div>
          <div class="web-media-tile">
            <img
              src="https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=80&auto=format&fit=crop"
              alt="Stained glass"
            />
          </div>
          <div class="web-media-tile">
            <img
              src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80&auto=format&fit=crop"
              alt="Candles"
            />
          </div>
          <div class="web-media-tile web-media-tile--wide">
            <img
              src="https://images.unsplash.com/photo-1473773508845-188df298d2d1?w=900&q=80&auto=format&fit=crop"
              alt="Choir singing"
            />
            <span class="web-media-play">▶</span>
            <span class="web-media-duration">3:24</span>
          </div>
          <div class="web-media-tile">
            <img
              src="https://images.unsplash.com/photo-1492321936769-b49830bc1d1e?w=600&q=80&auto=format&fit=crop"
              alt="Bells"
            />
          </div>
          <div class="web-media-tile">
            <img
              src="https://images.unsplash.com/photo-1531058020387-3be344556be6?w=600&q=80&auto=format&fit=crop"
              alt="Community"
            />
          </div>
        </div>
        <div class="web-sermons">
          <h3 class="web-sermons-title">Recent Sermons</h3>
          <div class="web-sermon-list">
            <div class="web-sermon-item">
              <button class="web-sermon-play">▶</button>
              <div class="web-sermon-info">
                <div class="web-sermon-name">Grace in Ordinary Time</div>
                <div class="web-sermon-meta">Fr. Michael · June 8 · 12 min</div>
              </div>
              <div class="web-sermon-waveform">
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
              </div>
            </div>
            <div class="web-sermon-item">
              <button class="web-sermon-play">▶</button>
              <div class="web-sermon-info">
                <div class="web-sermon-name">The Call to Discipleship</div>
                <div class="web-sermon-meta">Fr. Michael · June 1 · 15 min</div>
              </div>
              <div class="web-sermon-waveform">
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
              </div>
            </div>
            <div class="web-sermon-item">
              <button class="web-sermon-play">▶</button>
              <div class="web-sermon-info">
                <div class="web-sermon-name">Trinity Sunday Reflection</div>
                <div class="web-sermon-meta">Deacon William · May 25 · 8 min</div>
              </div>
              <div class="web-sermon-waveform">
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
              </div>
            </div>
          </div>
          <span class="web-sermons-link">View all sermons ›</span>
        </div>
      </div>
    </section>

    <!-- Clergy & Staff -->
    <section id="staff" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">Our people</span>
        <h2 class="web-section-title">Clergy & Staff</h2>
      </div>
      <div class="web-clergy">
        <article class="web-clergy-card web-clergy-card--pastor">
          <div class="web-clergy-photo web-clergy-photo--pastor">FJ</div>
          <div class="web-clergy-info">
            <span class="web-clergy-role">Pastor</span>
            <h3 class="web-clergy-name">Fr. James Mitchell</h3>
            <p class="web-clergy-bio">Fr. James has served as pastor of {parish.name} since 2019. He was ordained in 2005 and previously served at St. Patrick's Cathedral and Our Lady of Grace Parish.</p>
            <div class="web-clergy-actions">
              <a href="mailto:parish@stmarys.org" class="web-clergy-action">✉ Email</a>
              <a href="tel:5551234567" class="web-clergy-action">📞 Call</a>
            </div>
          </div>
        </article>

        <div class="web-clergy-grid">
          <article class="web-clergy-card">
            <div class="web-clergy-photo" style="background: linear-gradient(135deg, var(--secondary), var(--accent-blue));">MR</div>
            <h3 class="web-clergy-name">Fr. Michael Rodriguez</h3>
            <span class="web-clergy-role">Parochial Vicar</span>
            <p class="web-clergy-bio">A fluent Spanish speaker, Fr. Michael leads our Hispanic ministry and young adult group.</p>
          </article>

          <article class="web-clergy-card">
            <div class="web-clergy-photo" style="background: linear-gradient(135deg, #059669, #34D399);">DW</div>
            <h3 class="web-clergy-name">Deacon William Chen</h3>
            <span class="web-clergy-role">Permanent Deacon</span>
            <p class="web-clergy-bio">Ordained in 2020, Deacon William oversees baptism preparation and marriage ministry.</p>
          </article>

          <article class="web-clergy-card">
            <div class="web-clergy-photo" style="background: linear-gradient(135deg, #7C3AED, #A78BFA);">SK</div>
            <h3 class="web-clergy-name">Sarah Kowalski</h3>
            <span class="web-clergy-role">Parish Secretary</span>
            <p class="web-clergy-bio">The friendly voice at our office. Sarah handles registrations and scheduling.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Visit -->
    <section id="visit" class="web-section">
      <div class="web-section-header">
        <span class="web-section-eyebrow">Come see us</span>
        <h2 class="web-section-title">Visit & Connect</h2>
      </div>
      <div class="web-visit">
        <div class="web-visit-left">
          <div class="web-map">
            <iframe
              src="https://www.openstreetmap.org/export/embed.html?bbox=-86.28,41.66,-86.22,41.70&layer=mapnik"
              title="Map to {parish.name}"
              loading="lazy"
            ></iframe>
          </div>
          <div class="web-contact-grid">
            <div class="web-contact-card">
              <div class="web-contact-icon">📍</div>
              <div class="web-contact-label">Address</div>
              <div class="web-contact-value">123 Main St<br/>Downtown</div>
            </div>
            <div class="web-contact-card">
              <div class="web-contact-icon">📞</div>
              <div class="web-contact-label">Phone</div>
              <div class="web-contact-value">(555) 123-4567</div>
            </div>
            <div class="web-contact-card">
              <div class="web-contact-icon">🕐</div>
              <div class="web-contact-label">Office Hours</div>
              <div class="web-contact-value">Mon–Fri 9–4<br/>Sat 5pm Mass</div>
            </div>
            <div class="web-contact-card">
              <div class="web-contact-icon">✉️</div>
              <div class="web-contact-label">Email</div>
              <div class="web-contact-value">parish@stmarys.org</div>
            </div>
          </div>
        </div>
        <div class="web-visit-right">
          <div class="web-give-cta">
            <span class="web-give-eyebrow">Support our mission</span>
            <h3 class="web-give-title">Give to {parish.name}</h3>
            <p class="web-give-text">Your generosity sustains our ministries, our music, our outreach to those in need, and the care of our historic building.</p>
            <button class="web-give-btn" onclick={giveNow}>✦ Give Now</button>
          </div>
          <div class="web-social">
            <span class="web-section-eyebrow">Follow us</span>
            <div class="web-social-row">
              <span class="web-social-icon" style="background: linear-gradient(135deg, #E1306C, #F77737);" title="Instagram">📸</span>
              <span class="web-social-icon" style="background: #1877F2;" title="Facebook">📘</span>
              <span class="web-social-icon" style="background: #FF0000;" title="YouTube">▶️</span>
              <span class="web-social-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold));" title="Flocknote">✉️</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="web-footer">
    <div class="web-footer-inner">
      <div class="web-footer-brand">
        <div class="web-footer-icon">⛪</div>
        <div>
          <div class="web-footer-name">{parish.name}</div>
          <div class="web-footer-tag">Part of the Archdiocese</div>
        </div>
      </div>
      <div class="web-footer-links">
        <a href="#about">About</a>
        <a href="#mass">Mass Times</a>
        <a href="#news">News</a>
        <a href="#media">Gallery</a>
        <a href="#staff">Clergy</a>
        <a href="#visit">Contact</a>
      </div>
      <div class="web-footer-meta">
        <span>© 2026 {parish.name}. All rights reserved.</span>
        <button class="web-footer-link" onclick={goToProfile}>Switch to app view →</button>
      </div>
    </div>
  </footer>
</div>

<style>
  /* === WEB VIEW ROOT === */
  .parish-web {
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  /* === STICKY NAV === */
  .web-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }
  :global([data-theme='dark']) .web-nav {
    background: rgba(28, 28, 30, 0.85);
  }
  :global([data-theme='royal']) .web-nav {
    background: rgba(22, 12, 46, 0.85);
  }

  .web-nav-inner {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 24px;
  }

  .web-nav-back {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--border);
    background: var(--card);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: var(--text);
    flex-shrink: 0;
    transition: all 0.15s;
  }
  .web-nav-back:hover {
    background: var(--bg-warm);
  }
  .web-nav-back:active {
    transform: scale(0.9);
  }

  .web-nav-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .web-nav-brand-icon {
    font-size: 24px;
  }
  .web-nav-brand-name {
    font-family: 'Cinzel', Georgia, serif;
    font-weight: 700;
    font-size: 16px;
    color: var(--primary);
    white-space: nowrap;
  }

  .web-nav-links {
    display: none;
    flex: 1;
    justify-content: center;
    gap: 4px;
  }
  .web-nav-link {
    padding: 8px 14px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
    transition: all 0.15s;
  }
  .web-nav-link:hover {
    background: var(--bg-warm);
    color: var(--text);
  }
  .web-nav-link.active {
    color: var(--primary);
    font-weight: 600;
  }

  .web-nav-actions {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }
  .web-nav-action {
    border: none;
    border-radius: 8px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    font-family: inherit;
  }
  .web-nav-action--follow {
    background: var(--card);
    color: var(--text);
    border: 1px solid var(--border);
  }
  .web-nav-action--follow:hover {
    background: var(--bg-warm);
  }
  .web-nav-action--give {
    background: linear-gradient(135deg, var(--accent-gold), #C89530);
    color: white;
  }
  .web-nav-action--give:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(212, 160, 84, 0.3);
  }

  @media (min-width: 768px) {
    .web-nav-links {
      display: flex;
    }
  }

  /* === MOBILE BOTTOM NAV === */
  .web-mobile-nav {
    position: sticky;
    bottom: 0;
    z-index: 90;
    display: flex;
    background: var(--card);
    border-top: 1px solid var(--border);
    padding: 4px 4px calc(4px + var(--safe-bottom));
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .web-mobile-nav::-webkit-scrollbar {
    display: none;
  }
  .web-mobile-nav-link {
    flex: 1 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 12px;
    border: none;
    background: none;
    color: var(--text-secondary);
    text-decoration: none;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 8px;
    min-width: 60px;
    white-space: nowrap;
    transition: all 0.15s;
  }
  .web-mobile-nav-link:hover {
    background: var(--bg-warm);
  }
  .web-mobile-nav-link.active {
    color: var(--primary);
    background: var(--bg-warm);
  }
  .web-mobile-nav-link--back {
    color: var(--accent-gold);
    font-weight: 700;
  }
  .web-mobile-nav-label {
    font-size: 12px;
  }

  @media (min-width: 768px) {
    .web-mobile-nav {
      display: none;
    }
  }

  /* === HERO === */
  .web-hero {
    position: relative;
    height: 480px;
    overflow: hidden;
    display: flex;
    align-items: flex-end;
  }

  .web-hero-bg {
    position: absolute;
    inset: 0;
  }
  .web-hero-bg img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .web-hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      rgba(0, 0, 0, 0) 0%,
      rgba(0, 0, 0, 0) 30%,
      rgba(0, 0, 0, 0.55) 75%,
      rgba(0, 0, 0, 0.8) 100%
    );
  }

  .web-hero-content {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 32px 40px;
    color: white;
  }

  .web-hero-text {
    max-width: 640px;
    margin-bottom: 28px;
  }

  .web-hero-name {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 44px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin: 0 0 8px;
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
  }

  .web-hero-meta {
    font-size: 15px;
    font-weight: 500;
    margin: 0 0 12px;
    opacity: 0.92;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
  }

  .web-hero-tagline {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 18px;
    font-style: italic;
    font-weight: 400;
    margin: 0;
    opacity: 0.95;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
  }

  .web-hero-info {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .web-hero-info-item {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 12px;
    padding: 10px 16px;
    min-width: 110px;
    color: white;
    text-decoration: none;
    transition: all 0.15s;
  }
  .web-hero-info-item:hover {
    background: rgba(255, 255, 255, 0.25);
    transform: translateY(-1px);
  }
  .web-hero-info-item--link {
    cursor: pointer;
  }

  .web-hero-info-icon {
    font-size: 16px;
    margin-bottom: 2px;
  }
  .web-hero-info-label {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    opacity: 0.85;
    font-weight: 600;
  }
  .web-hero-info-value {
    font-size: 14px;
    font-weight: 700;
    margin-top: 1px;
  }

  @media (min-width: 768px) {
    .web-hero {
      height: 540px;
    }
    .web-hero-name {
      font-size: 56px;
    }
    .web-hero-tagline {
      font-size: 20px;
    }
    .web-hero-info {
      gap: 12px;
    }
    .web-hero-info-item {
      padding: 12px 20px;
      min-width: 130px;
    }
  }

  /* === MAIN === */
  .web-main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px 80px;
  }

  .web-section {
    padding: 64px 0;
    border-bottom: 1px solid var(--border);
    scroll-margin-top: 80px;
  }
  .web-section:last-child {
    border-bottom: none;
  }

  .web-section-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 16px;
    margin-bottom: 32px;
    padding-bottom: 16px;
    border-bottom: 2px solid var(--border);
  }

  .web-section-eyebrow {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--accent-gold);
    font-weight: 700;
    margin-bottom: 4px;
  }

  .web-section-title {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 30px;
    font-weight: 700;
    color: var(--text);
    margin: 0;
    letter-spacing: -0.01em;
    flex: 1;
    min-width: 200px;
  }

  .web-section-link {
    font-size: 14px;
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: opacity 0.15s;
  }
  .web-section-link:hover {
    opacity: 0.7;
  }

  /* === ABOUT === */
  .web-about {
    max-width: 100%;
  }
  .web-about-lead {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 20px;
    line-height: 1.6;
    color: var(--text);
    margin: 0 0 32px;
    font-style: italic;
  }
  .web-about-facts {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 40px;
  }
  .web-fact {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px;
    text-align: center;
  }
  .web-fact-value {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 28px;
    font-weight: 700;
    color: var(--primary);
    line-height: 1.1;
  }
  .web-fact-label {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
    font-weight: 600;
    margin-top: 4px;
  }

  .web-about-tags .web-section-eyebrow {
    margin-bottom: 12px;
  }
  .web-tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .web-tag {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text);
  }

  @media (min-width: 768px) {
    .web-about-facts {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  /* === MASS === */
  .web-mass-layout {
    display: grid;
    gap: 24px;
  }
  .web-mass-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
  }
  .web-mass-card--today {
    border-top: 3px solid var(--accent-gold);
  }
  .web-mass-card-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 20px 24px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-warm);
  }
  .web-mass-card-header h3 {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 22px;
    font-weight: 700;
    color: var(--text);
    margin: 0;
  }
  .web-mass-card-date {
    font-size: 13px;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .web-mass-list {
    padding: 8px 0;
  }
  .web-mass-row {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 24px;
    border-bottom: 1px solid var(--border);
  }
  .web-mass-row:last-child {
    border-bottom: none;
  }
  .web-mass-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: white;
    flex-shrink: 0;
  }
  .web-mass-info {
    flex: 1;
  }
  .web-mass-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
  }
  .web-mass-time {
    font-size: 13px;
    color: var(--text-secondary);
    margin-top: 2px;
  }
  .web-mass-upcoming {
    background: var(--accent-gold);
    color: var(--primary);
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    margin-left: 8px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .web-mass-week {
    display: grid;
    grid-template-columns: 1fr;
  }
  .web-mass-day {
    display: grid;
    grid-template-columns: 60px 1fr;
    gap: 16px;
    align-items: center;
    padding: 16px 24px;
    border-bottom: 1px solid var(--border);
  }
  .web-mass-day:last-child {
    border-bottom: none;
  }
  .web-mass-day.today {
    background: rgba(212, 160, 84, 0.08);
  }
  .web-mass-day-letter {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 20px;
    font-weight: 700;
    color: var(--primary);
    text-align: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--bg-warm);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .web-mass-day.today .web-mass-day-letter {
    background: var(--primary);
    color: white;
  }
  .web-mass-day-name {
    display: none;
  }
  .web-mass-day-events {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .web-mass-chip {
    font-size: 12px;
    padding: 4px 10px;
    border-radius: 6px;
    background: var(--bg-warm);
    color: var(--text);
    font-weight: 500;
  }
  .web-mass-chip[data-type="mass"] {
    background: #FFF8E7;
    color: #92400E;
  }
  .web-mass-chip[data-type="confession"] {
    background: #EEF0FF;
    color: var(--primary);
  }
  .web-mass-chip[data-type="adoration"] {
    background: #F3E8FF;
    color: #7C3AED;
  }

  @media (min-width: 1024px) {
    .web-mass-layout {
      grid-template-columns: 1fr 1.2fr;
    }
  }

  /* === NEWS === */
  .web-news-grid {
    display: grid;
    gap: 24px;
  }
  .web-news-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
    transition: all 0.2s;
  }
  .web-news-card:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  }

  .web-news-image {
    position: relative;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--bg-warm);
  }
  .web-news-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.3s;
  }
  .web-news-card:hover .web-news-image img {
    transform: scale(1.03);
  }
  .web-news-image--featured {
    aspect-ratio: 21 / 9;
  }
  .web-news-play,
  .web-media-play {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 48px;
    height: 48px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    color: var(--primary);
    font-weight: 700;
  }
  .web-news-duration,
  .web-media-duration {
    position: absolute;
    bottom: 8px;
    right: 8px;
    background: rgba(0, 0, 0, 0.75);
    color: white;
    font-size: 11px;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 500;
  }

  .web-news-body {
    padding: 20px 24px 24px;
  }
  .web-news-eyebrow {
    display: inline-block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 8px;
  }
  .web-news-eyebrow--video {
    color: #DC2626;
  }
  .web-news-eyebrow--photo {
    color: #059669;
  }
  .web-news-headline {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 20px;
    font-weight: 700;
    color: var(--text);
    margin: 0 0 8px;
    line-height: 1.3;
  }
  .web-news-headline--featured {
    font-size: 26px;
  }
  .web-news-excerpt {
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 0 0 12px;
  }
  .web-news-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 12px;
    color: var(--text-light);
  }

  @media (min-width: 1024px) {
    .web-news-grid {
      grid-template-columns: 1.6fr 1fr 1fr;
    }
    .web-news-card--featured {
      grid-row: span 2;
    }
    .web-news-image--featured {
      aspect-ratio: 16 / 10;
      height: 100%;
    }
    .web-news-headline--featured {
      font-size: 30px;
    }
  }

  /* === MEDIA === */
  .web-media-layout {
    display: grid;
    gap: 32px;
  }
  .web-media-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: 180px;
    grid-auto-flow: dense;
    gap: 8px;
  }
  .web-media-tile {
    position: relative;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    background: var(--bg-warm);
  }
  .web-media-tile img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.3s;
  }
  .web-media-tile:hover img {
    transform: scale(1.05);
  }
  .web-media-tile--feature {
    grid-column: span 2;
    grid-row: span 2;
  }
  .web-media-tile--wide {
    grid-column: span 2;
  }

  .web-sermons {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
  }
  .web-sermons-title {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 16px;
    color: var(--text);
  }
  .web-sermon-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .web-sermon-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 10px;
    background: var(--bg);
    transition: background 0.15s;
  }
  .web-sermon-item:hover {
    background: var(--bg-warm);
  }
  .web-sermon-play {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: none;
    background: linear-gradient(135deg, var(--primary), var(--accent-gold));
    color: white;
    font-size: 14px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .web-sermon-info {
    flex: 1;
    min-width: 0;
  }
  .web-sermon-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .web-sermon-meta {
    font-size: 11px;
    color: var(--text-secondary);
    margin-top: 2px;
  }
  .web-sermon-waveform {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 24px;
    flex-shrink: 0;
  }
  .web-sermon-waveform .bar {
    width: 3px;
    background: var(--accent-gold);
    border-radius: 2px;
    opacity: 0.6;
  }
  .web-sermon-waveform .bar:nth-child(1) { height: 40%; }
  .web-sermon-waveform .bar:nth-child(2) { height: 70%; }
  .web-sermon-waveform .bar:nth-child(3) { height: 50%; }
  .web-sermon-waveform .bar:nth-child(4) { height: 90%; }
  .web-sermon-waveform .bar:nth-child(5) { height: 60%; }
  .web-sermon-waveform .bar:nth-child(6) { height: 30%; }
  .web-sermon-waveform .bar:nth-child(7) { height: 80%; }
  .web-sermon-waveform .bar:nth-child(8) { height: 45%; }
  .web-sermon-waveform .bar:nth-child(9) { height: 65%; }
  .web-sermon-waveform .bar:nth-child(10) { height: 85%; }
  .web-sermon-waveform .bar:nth-child(11) { height: 55%; }
  .web-sermon-waveform .bar:nth-child(12) { height: 75%; }
  .web-sermons-link {
    display: block;
    margin-top: 12px;
    text-align: center;
    font-size: 13px;
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
  }

  @media (min-width: 1024px) {
    .web-media-grid {
      grid-template-columns: repeat(4, 1fr);
    }
    .web-media-layout {
      grid-template-columns: 2fr 1fr;
    }
  }

  /* === CLERGY === */
  .web-clergy {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .web-clergy-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
  }
  .web-clergy-card--pastor {
    display: flex;
    gap: 24px;
    align-items: center;
    border-left: 4px solid var(--accent-gold);
  }
  .web-clergy-photo {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), var(--accent-gold));
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .web-clergy-photo--pastor {
    width: 140px;
    height: 140px;
    border-radius: 16px;
    font-size: 48px;
  }
  .web-clergy-info {
    flex: 1;
  }
  .web-clergy-name {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 22px;
    font-weight: 700;
    color: var(--text);
    margin: 4px 0 2px;
  }
  .web-clergy-role {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--accent-gold);
    font-weight: 700;
  }
  .web-clergy-bio {
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 8px 0 12px;
  }
  .web-clergy-actions {
    display: flex;
    gap: 8px;
  }
  .web-clergy-action {
    padding: 6px 14px;
    background: var(--bg-warm);
    border: 1px solid var(--border);
    border-radius: 6px;
    font-size: 12px;
    color: var(--text);
    text-decoration: none;
    font-weight: 600;
    transition: all 0.15s;
  }
  .web-clergy-action:hover {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }

  .web-clergy-grid {
    display: grid;
    gap: 16px;
  }
  .web-clergy-grid .web-clergy-card {
    text-align: center;
  }
  .web-clergy-grid .web-clergy-photo {
    margin: 0 auto 12px;
  }
  .web-clergy-grid .web-clergy-name {
    font-size: 16px;
    margin: 8px 0 0;
  }
  .web-clergy-grid .web-clergy-bio {
    font-size: 13px;
    margin: 8px 0 0;
  }

  @media (min-width: 1024px) {
    .web-clergy-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  /* === VISIT === */
  .web-visit {
    display: grid;
    gap: 32px;
  }
  .web-map {
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid var(--border);
    aspect-ratio: 16 / 9;
    margin-bottom: 16px;
  }
  .web-map iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }

  .web-contact-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .web-contact-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px;
  }
  .web-contact-icon {
    font-size: 18px;
    margin-bottom: 4px;
  }
  .web-contact-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
    font-weight: 600;
  }
  .web-contact-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text);
    margin-top: 2px;
    line-height: 1.4;
  }

  .web-give-cta {
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    border-radius: 16px;
    padding: 28px;
    color: white;
    margin-bottom: 24px;
  }
  .web-give-eyebrow {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--accent-gold-light);
    font-weight: 700;
    margin-bottom: 8px;
  }
  .web-give-title {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 22px;
    font-weight: 700;
    margin: 0 0 8px;
  }
  .web-give-text {
    font-size: 14px;
    line-height: 1.5;
    opacity: 0.9;
    margin: 0 0 16px;
  }
  .web-give-btn {
    width: 100%;
    padding: 14px;
    background: var(--accent-gold);
    color: var(--primary);
    border: none;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    font-family: inherit;
    transition: all 0.15s;
  }
  .web-give-btn:hover {
    background: var(--accent-gold-light);
    transform: translateY(-1px);
  }

  .web-social .web-section-eyebrow {
    margin-bottom: 12px;
  }
  .web-social-row {
    display: flex;
    gap: 10px;
  }
  .web-social-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    color: white;
    text-decoration: none;
    transition: transform 0.15s;
  }
  .web-social-icon:hover {
    transform: translateY(-2px);
  }

  @media (min-width: 1024px) {
    .web-visit {
      grid-template-columns: 1.4fr 1fr;
    }
  }

  /* === FOOTER === */
  .web-footer {
    background: var(--primary);
    color: white;
    padding: 32px 0;
  }
  .web-footer-inner {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
  }
  .web-footer-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .web-footer-icon {
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
  }
  .web-footer-name {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 14px;
    font-weight: 700;
  }
  .web-footer-tag {
    font-size: 11px;
    opacity: 0.7;
  }
  .web-footer-links {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
  .web-footer-links a {
    font-size: 13px;
    color: white;
    text-decoration: none;
    opacity: 0.85;
  }
  .web-footer-links a:hover {
    opacity: 1;
  }
  .web-footer-meta {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.15);
    font-size: 12px;
    opacity: 0.75;
  }
  .web-footer-link {
    background: none;
    border: none;
    color: var(--accent-gold-light);
    font-size: 12px;
    cursor: pointer;
    font-weight: 600;
    font-family: inherit;
  }
  .web-footer-link:hover {
    text-decoration: underline;
  }
</style>
