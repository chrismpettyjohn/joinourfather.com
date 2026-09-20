<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate, showModal, hideModal, showPostDetail, showLikedBy, showProfile, sharePost, openParishPicker, setParishTab, parishTab, selectedParish, openParishWebsite, checkIns, checkInParish } from '../stores';

  let expandedClergy: string | null = 'james';
  let checkInNotes = '';
  let checkingIn = false;
  let checkInSuccess = false;

  async function handleCheckIn() {
    if (checkingIn) return;
    checkingIn = true;
    try {
      await checkInParish($selectedParish, checkInNotes);
      checkInNotes = '';
      checkInSuccess = true;
      setTimeout(() => {
        checkInSuccess = false;
      }, 3000);
    } catch (err) {
      // handled in store
    } finally {
      checkingIn = false;
    }
  }

  $: parishCheckIns = $checkIns.filter(c => c.parishId === $selectedParish);

  function toggleClergy(name: string) {
    expandedClergy = expandedClergy === name ? null : name;
  }

  function showParishTab(tabName: string) {
    const tabs = document.querySelectorAll('#detail-parish .parish-tab-fb');
    tabs.forEach(function(t) { t.classList.remove('active'); (t as HTMLElement).style.color = 'var(--text-light)'; (t as HTMLElement).style.borderBottomColor = 'transparent'; });
    document.querySelectorAll('.parish-tab-content').forEach(function(c) { (c as HTMLElement).classList.remove('active'); });
    const tabIndex = tabName === 'schedule' ? 0 : tabName === 'passport' ? 1 : tabName === 'media' ? 2 : 3;
    if (tabs[tabIndex]) { tabs[tabIndex].classList.add('active'); (tabs[tabIndex] as HTMLElement).style.color = 'var(--primary)'; (tabs[tabIndex] as HTMLElement).style.borderBottomColor = 'var(--primary)'; }
    const contentEl = document.getElementById('parish-tab-' + tabName);
    if (contentEl) contentEl.classList.add('active');
    setParishTab(tabName);
  }

  // Initialize tab from URL route
  $: if ($activeDetail === 'parish' && typeof window !== 'undefined') {
    setTimeout(() => showParishTab($parishTab), 0);
  }

  function switchSchedView(view: string) {
    document.querySelectorAll('.sched-view-btn').forEach(function(b) {
      (b as HTMLElement).style.color = 'var(--text-light)';
      b.classList.remove('active');
    });
    document.querySelectorAll('.sched-view-content').forEach(function(c) { (c as HTMLElement).style.display = 'none'; });
    const btn = document.querySelector('.sched-view-btn[data-view="' + view + '"]');
    if (btn) { (btn as HTMLElement).style.color = 'var(--primary)'; btn.classList.add('active'); }
    const content = document.getElementById('sched-' + view);
    if (content) (content as HTMLElement).style.display = '';
    const label = document.getElementById('sched-date-label');
    if (label) {
      if (view === 'daily') label.textContent = 'Friday, June 12, 2026';
      else if (view === 'weekly') label.textContent = 'Week of June 7 – 13, 2026';
      else if (view === 'monthly') label.textContent = 'June 2026';
    }
  }

  function toggleFilter(type: string) {
    const chip = document.querySelector('.sched-filter[data-filter="' + type + '"]');
    if (!chip) return;
    chip.classList.toggle('active');
    const isActive = chip.classList.contains('active');
    (chip as HTMLElement).style.opacity = isActive ? '1' : '0.4';
    applyFilters();
  }

  function applyFilters() {
    const activeFilters: string[] = [];
    document.querySelectorAll('.sched-filter.active').forEach(function(c) { activeFilters.push(c.getAttribute('data-filter') || ''); });
    if (activeFilters.length === 0) {
      document.querySelectorAll('.schedule-item[data-type], .week-row[data-types]').forEach(function(item) { (item as HTMLElement).style.display = ''; });
      return;
    }
    document.querySelectorAll('.schedule-item[data-type]').forEach(function(item) {
      const t = item.getAttribute('data-type');
      (item as HTMLElement).style.display = activeFilters.indexOf(t || '') >= 0 ? '' : 'none';
    });
    document.querySelectorAll('.week-row[data-types]').forEach(function(row) {
      const types = (row.getAttribute('data-types') || '').split(' ');
      const show = types.some(function(t) { return activeFilters.indexOf(t) >= 0; });
      (row as HTMLElement).style.display = show ? '' : 'none';
    });
  }
</script>

{#if $activeDetail === 'parish'}
<div class="detail-overlay" id="detail-parish">
<div class="detail-header" style="position: absolute; top: 0; left: 0; right: 0; z-index: 20; background: rgba(0,0,0,0.2); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);">
  <button class="back-btn" onclick={() => hideDetail('parish')} style="background: rgba(255,255,255,0.2); color: white; border: none; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);">←</button>
  <div class="detail-title" style="color: white;">Parish</div>
  <button class="open-website-btn" onclick={() => openParishWebsite($selectedParish)} style="margin-left: auto; padding: 6px 12px; background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);">Open website →</button>
</div>

<div class="detail-body" style="padding-top: 0;">

<!-- Cover photo -->
<div class="parish-cover">
  <div class="parish-cover-gradient"></div>
</div>

<!-- Profile picture (outside cover to avoid overflow clipping) -->
<div style="position: relative; z-index: 5; margin-top: -44px; display: flex; justify-content: center;">
  <div class="parish-avatar">⛪</div>
</div>

<!-- Profile info bar -->
<div style="padding: 56px 16px 8px; text-align: center;">
  <div style="font-weight: 800; font-size: 20px; color: var(--text); letter-spacing: -0.02em;">St. Mary's Catholic Church</div>
  <div style="font-size: 13px; color: var(--text-secondary); margin-top: 2px;">0.3 mi · Catholic · Est. 1852</div>
  <div style="font-size: 12px; color: var(--text-light); margin-top: 2px;">1.2K followers · 3.4K served yearly</div>
  <button class="btn btn-gold btn-sm" style="font-size: 12px; padding: 7px 24px; margin-top: 10px;" onclick={() => { const el = document.querySelector('#detail-parish .btn-gold') as HTMLElement; if (el) { el.textContent = '✓ Following'; el.style.background = 'var(--success)'; el.style.boxShadow = 'none'; } }}>✦ Follow</button>
</div>

<!-- About blurb -->
<div style="padding: 12px 16px 0;">
  <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; text-align: center;">A welcoming parish in the heart of downtown, serving the community since 1852. Known for beautiful liturgy and active social justice ministry.</div>
</div>

<!-- Key info cards -->
<div class="info-grid">
  <div class="info-card">
    <div class="info-card-icon">✝️</div>
    <div class="info-card-label">Next Mass</div>
    <div class="info-card-value">5:30 PM</div>
  </div>
  <div class="info-card">
    <div class="info-card-icon">📍</div>
    <div class="info-card-label">Address</div>
    <div class="info-card-value">0.3 mi away</div>
  </div>
  <div class="info-card">
    <div class="info-card-icon">📞</div>
    <div class="info-card-label">Phone</div>
    <div class="info-card-value">(555) 123-4567</div>
  </div>
  <div class="info-card">
    <div class="info-card-icon">👥</div>
    <div class="info-card-label">Followers</div>
    <div class="info-card-value">1.2K</div>
  </div>
</div>

<!-- Tabs -->
<div style="display: flex; border-bottom: 2px solid var(--border); margin: 0;">
  <button type="button" class="parish-tab-fb active pressable-tight" onclick={() => showParishTab('schedule')} style="flex: 1; text-align: center; padding: 10px 0 8px; font-size: 13px; font-weight: 600; color: var(--text-light); cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.15s;" onmouseenter={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text)' }} onmouseleave={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text-light)' }}>Schedule</button>
  <button type="button" class="parish-tab-fb pressable-tight" onclick={() => showParishTab('passport')} style="flex: 1; text-align: center; padding: 10px 0 8px; font-size: 13px; font-weight: 600; color: var(--text-light); cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.15s;" onmouseenter={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text)' }} onmouseleave={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text-light)' }}>Passport</button>
  <button type="button" class="parish-tab-fb pressable-tight" onclick={() => showParishTab('media')} style="flex: 1; text-align: center; padding: 10px 0 8px; font-size: 13px; font-weight: 600; color: var(--text-light); cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.15s;" onmouseenter={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text)' }} onmouseleave={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text-light)' }}>Media</button>
  <button type="button" class="parish-tab-fb pressable-tight" onclick={() => showParishTab('about')} style="flex: 1; text-align: center; padding: 10px 0 8px; font-size: 13px; font-weight: 600; color: var(--text-light); cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.15s;" onmouseenter={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text)' }} onmouseleave={(e) => { if(!(e.target as HTMLElement).classList.contains('active'))(e.target as HTMLElement).style.color='var(--text-light)' }}>About</button>
</div>

<!-- Schedule tab -->
<div class="parish-tab-content active" id="parish-tab-schedule">
  <div class="card" style="padding: 0; overflow: hidden;">

    <!-- Card header with date + view switcher -->
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; border-bottom: 1px solid var(--border);">
      <div style="font-size: 13px; color: var(--text-light); font-weight: 500;" id="sched-date-label">Friday, June 12, 2026</div>
      <div style="display: flex; gap: 12px; font-size: 12px; font-weight: 600;">
        <button type="button" class="sched-view-btn active pressable-inline" data-view="daily" onclick={() => switchSchedView('daily')} style="color: var(--primary); cursor: pointer;">Today</button>
        <span style="color: var(--border);">|</span>
        <button type="button" class="sched-view-btn pressable-inline" data-view="weekly" onclick={() => switchSchedView('weekly')} style="color: var(--text-light); cursor: pointer;">Week</button>
        <span style="color: var(--border);">|</span>
        <button type="button" class="sched-view-btn pressable-inline" data-view="monthly" onclick={() => switchSchedView('monthly')} style="color: var(--text-light); cursor: pointer;">Month</button>
      </div>
    </div>

    <!-- Icon filter key -->
    <div style="display: flex; gap: 8px; padding: 10px 16px; border-bottom: 1px solid var(--border); flex-wrap: wrap;">
      <button type="button" class="sched-filter active pressable-inline" data-filter="mass" onclick={() => toggleFilter('mass')} style="font-size: 11px; padding: 4px 10px; border-radius: 6px; background: var(--warning-light); color: var(--gold-deep); cursor: pointer; transition: all 0.1s;">✝️ Mass</button>
      <button type="button" class="sched-filter active pressable-inline" data-filter="confession" onclick={() => toggleFilter('confession')} style="font-size: 11px; padding: 4px 10px; border-radius: 6px; background: var(--primary-soft); color: var(--primary); cursor: pointer; transition: all 0.1s;">🕊️ Confession</button>
      <button type="button" class="sched-filter active pressable-inline" data-filter="adoration" onclick={() => toggleFilter('adoration')} style="font-size: 11px; padding: 4px 10px; border-radius: 6px; background: var(--secondary-light); color: var(--secondary); cursor: pointer; transition: all 0.1s;">🛐 Adoration</button>
      <button type="button" class="sched-filter active pressable-inline" data-filter="event" onclick={() => toggleFilter('event')} style="font-size: 11px; padding: 4px 10px; border-radius: 6px; background: var(--success-light); color: var(--success); cursor: pointer; transition: all 0.1s;">🎉 Events</button>
    </div>

    <!-- Daily view -->
    <div class="sched-view-content" id="sched-daily">
      <div class="schedule-item" data-type="mass" style="padding: 12px 16px;">
        <div class="schedule-icon" style="background: var(--primary);">✝️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Daily Mass</div>
          <div class="schedule-item-detail">7:00 AM · 12:10 PM · <span style="color: var(--accent-gold); font-weight: 600;">5:30 PM ▸ upcoming</span></div>
        </div>
      </div>
      <div class="schedule-item" data-type="confession" style="padding: 12px 16px;">
        <div class="schedule-icon" style="background: var(--secondary);">🕊️</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Confession</div>
          <div class="schedule-item-detail">3:00 – 4:00 PM</div>
        </div>
      </div>
      <div class="schedule-item" data-type="adoration" style="padding: 12px 16px;">
        <div class="schedule-icon" style="background: var(--success);">🛐</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Adoration</div>
          <div class="schedule-item-detail">9:00 AM – 12:00 PM</div>
        </div>
      </div>
    </div>

    <!-- Weekly view -->
    <div class="sched-view-content" id="sched-weekly" style="display: none;">
      <div class="week-row" data-types="mass confession" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border);">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">S</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Sunday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 8</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 10</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 5:30</span>
          <span style="font-size: 11px; background: var(--primary-soft); color: var(--primary); padding: 2px 6px; border-radius: 4px;">🕊️ 3–4</span>
        </div>
      </div>
      <div class="week-row" data-types="mass" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border);">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">M</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Monday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 7:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 12:10</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border);">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">T</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Tuesday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 7:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 12:10</span>
        </div>
      </div>
      <div class="week-row" data-types="mass" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border);">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">W</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Wednesday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 7:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 12:10</span>
        </div>
      </div>
      <div class="week-row" data-types="mass" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border);">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">T</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Thursday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 7:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 12:10</span>
        </div>
      </div>
      <div class="week-row" data-types="mass confession adoration" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--border); background: var(--primary-soft);">
        <div style="width: 32px; height: 32px; background: var(--primary); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: white;">F</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Friday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 7:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 12:10</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 5:30</span>
          <span style="font-size: 11px; background: var(--primary-soft); color: var(--primary); padding: 2px 6px; border-radius: 4px;">🕊️ 3–4</span>
          <span style="font-size: 11px; background: var(--secondary-light); color: var(--secondary); padding: 2px 6px; border-radius: 4px;">🛐 9–12</span>
        </div>
      </div>
      <div class="week-row" data-types="mass" style="display: flex; align-items: center; gap: 10px; padding: 12px 16px;">
        <div style="width: 32px; height: 32px; background: var(--bg); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: var(--text-light);">S</div>
        <div style="font-weight: 600; font-size: 14px; color: var(--text); flex: 1;">Saturday</div>
        <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 8:00</span>
          <span style="font-size: 11px; background: var(--warning-light); color: var(--gold-deep); padding: 2px 6px; border-radius: 4px;">✝️ 5:00 Vigil</span>
        </div>
      </div>
    </div>

    <!-- Monthly view -->
    <div class="sched-view-content" id="sched-monthly" style="display: none;">
      <div style="padding: 12px 16px 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div style="font-size: 14px; color: var(--text); font-weight: 700;">June 2026</div>
          <div style="display: flex; gap: 16px;">
            <div style="font-size: 18px; cursor: pointer; color: var(--text-light);">‹</div>
            <div style="font-size: 18px; cursor: pointer; color: var(--text-light);">›</div>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; font-size: 12px; margin-top: 10px;">
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">S</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">M</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">T</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">W</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">T</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">F</div>
          <div style="font-weight: 600; color: var(--text-light); padding: 6px 0;">S</div>
          <div style="padding: 6px 0; color: var(--text-light);">1</div>
          <div style="padding: 6px 0; color: var(--text-light);">2</div>
          <div style="padding: 6px 0; color: var(--text-light);">3</div>
          <div style="padding: 6px 0; color: var(--text-light);">4</div>
          <div style="padding: 6px 0; color: var(--text-light);">5</div>
          <div style="padding: 6px 0; color: var(--text-light);">6</div>
          <div style="padding: 6px 0; color: var(--text-light);">7</div>
          <div style="padding: 6px 0; color: var(--text-light);">8</div>
          <div style="padding: 6px 0; color: var(--text-light);">9</div>
          <div style="padding: 6px 0; color: var(--text-light);">10</div>
          <div style="padding: 6px 0; color: var(--text-light);">11</div>
          <div><div style="width: 30px; height: 30px; background: var(--primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; font-weight: 700; cursor: pointer;">12</div></div>
          <div style="padding: 6px 0; color: var(--text-light);">13</div>
          <div style="padding: 6px 0; font-weight: 600; color: var(--accent-gold); cursor: pointer;">15</div>
          <div style="padding: 6px 0; color: var(--text-light);">16</div>
          <div style="padding: 6px 0; color: var(--text-light);">17</div>
          <div style="padding: 6px 0; color: var(--text-light);">18</div>
          <div style="padding: 6px 0; color: var(--text-light);">19</div>
          <div style="padding: 6px 0; color: var(--text-light);">20</div>
          <div style="padding: 6px 0; color: var(--text-light);">21</div>
          <div style="padding: 6px 0; font-weight: 600; color: var(--success); cursor: pointer;">22</div>
          <div style="padding: 6px 0; color: var(--text-light);">23</div>
          <div style="padding: 6px 0; color: var(--text-light);">24</div>
          <div style="padding: 6px 0; color: var(--text-light);">25</div>
          <div style="padding: 6px 0; color: var(--text-light);">26</div>
          <div style="padding: 6px 0; color: var(--text-light);">27</div>
          <div style="padding: 6px 0; color: var(--text-light);">28</div>
          <div style="padding: 6px 0; color: var(--text-light);">29</div>
          <div style="padding: 6px 0; color: var(--text-light);">30</div>
        </div>
        <div style="margin-top: 12px; display: flex; gap: 14px; font-size: 11px; color: var(--text-light); flex-wrap: wrap;">
          <span><span style="display: inline-block; width: 10px; height: 10px; background: var(--primary); border-radius: 50%; vertical-align: middle; margin-right: 4px;"></span>Today</span>
          <span><span style="display: inline-block; width: 10px; height: 10px; background: var(--accent-gold); border-radius: 50%; vertical-align: middle; margin-right: 4px;"></span>Mass</span>
          <span><span style="display: inline-block; width: 10px; height: 10px; background: var(--primary-soft); border: 2px solid var(--primary); border-radius: 50%; vertical-align: middle; margin-right: 4px; display: inline-block;"></span>Confession</span>
          <span><span style="display: inline-block; width: 10px; height: 10px; background: var(--secondary-light); border: 2px solid var(--secondary); border-radius: 50%; vertical-align: middle; margin-right: 4px; display: inline-block;"></span>Adoration</span>
          <span><span style="display: inline-block; width: 10px; height: 10px; background: var(--success); border-radius: 50%; vertical-align: middle; margin-right: 4px;"></span>Events</span>
        </div>
      </div>
    </div>

    <!-- Give button -->
    <div style="padding: 8px 16px 14px; border-top: 1px solid var(--border);">
      <button class="btn btn-outline btn-block" onclick={() => navigate('give')} style="border-color: var(--accent-gold); color: var(--accent-gold); font-size: 13px; padding: 10px; min-height: 44px;">✦ Give to St. Mary's</button>
    </div>

  </div>
</div>

<!-- Passport tab -->
<div class="parish-tab-content" id="parish-tab-passport">
  <div style="padding: 16px;">
    <!-- Record Visit card -->
    <div class="card card-padded" style="margin-bottom: 16px; background: var(--warning-light);">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
        <span style="font-size: 24px;">📍</span>
        <div>
          <div style="font-size: 15px; font-weight: 700; color: var(--primary);">Pilgrimage Check-In</div>
          <div style="font-size: 12px; color: var(--text-secondary);">Record your visit and save a private prayer reflection.</div>
        </div>
      </div>

      {#if checkInSuccess}
        <div style="background: rgba(5,150,105,0.1); border: 1px solid var(--success); color: var(--success); border-radius: 8px; padding: 10px; text-align: center; font-size: 13px; font-weight: 600; margin-bottom: 12px; animation: bounce 0.3s;">
          ✓ Visit successfully recorded in your passport!
        </div>
      {/if}

      <div style="display: flex; flex-direction: column; gap: 10px;">
        <textarea
          bind:value={checkInNotes}
          placeholder="Write your private journal notes here (e.g., homily thoughts, prayer intentions)..."
          rows="3"
          style="width: 100%; border: 1px solid var(--border); border-radius: var(--radius-xs); padding: 10px; font-family: inherit; font-size: 13px; resize: none; outline: none; background: var(--bg); color: var(--text);"
        ></textarea>
        <button
          class="btn btn-gold btn-block"
          style="min-height: 40px; font-size: 13px;"
          onclick={handleCheckIn}
          disabled={checkingIn}
        >
          {checkingIn ? 'Recording...' : '✦ Record Visit'}
        </button>
      </div>
    </div>

    <!-- Timeline of previous check-ins -->
    <div style="font-weight: 700; font-size: 14px; color: var(--text); margin-bottom: 12px;">My Visit History ({parishCheckIns.length})</div>
    {#if parishCheckIns.length === 0}
      <div class="card card-padded" style="text-align: center; color: var(--text-light); font-size: 13px; padding: 30px 10px;">
        No previous visits logged for this parish yet. Your spiritual logs are private to you.
      </div>
    {:else}
      <div style="display: flex; flex-direction: column; gap: 10px;">
        {#each parishCheckIns as checkIn}
          <div class="card card-padded" style="border-left: 4px solid var(--accent-gold); margin-bottom: 4px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span style="font-size: 12px; font-weight: 700; color: var(--primary);">Checked In</span>
              <span style="font-size: 11px; color: var(--text-light);">{new Date(checkIn.visitedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
            {#if checkIn.notes}
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; font-style: italic; white-space: pre-wrap; margin: 0;">
                "{checkIn.notes}"
              </p>
            {:else}
              <span style="font-size: 12px; color: var(--text-light); font-style: italic;">No reflection notes saved.</span>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<!-- Media tab -->
<div class="parish-tab-content" id="parish-tab-media">
  <div style="padding: 12px 16px;">
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px;">
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: var(--primary); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px; overflow: hidden; position: relative;" onclick={() => alert('Opening photo gallery...')}>
        <div style="font-size: 28px;">⛪</div>
      </button>
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: var(--success); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px; overflow: hidden; position: relative;" onclick={() => alert('Opening photo gallery...')}>
        <div style="font-size: 28px;">🌿</div>
      </button>
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: var(--accent-gold); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px; overflow: hidden; position: relative;" onclick={() => alert('Opening photo gallery...')}>
        <div style="font-size: 28px;">🕯️</div>
      </button>
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: var(--stained-amethyst); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px; position: relative;" onclick={() => alert('Opening photo gallery...')}>
        <div style="font-size: 28px;">🔔</div>
      </button>
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: #111; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px; position: relative;" onclick={() => alert('Playing video...')}>
        <div style="width: 36px; height: 36px; background: rgba(255,255,255,0.9); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
          <div style="width: 0; height: 0; border-left: 14px solid var(--primary); border-top: 9px solid transparent; border-bottom: 9px solid transparent; margin-left: 3px;"></div>
        </div>
        <div style="position: absolute; bottom: 6px; right: 6px; font-size: 10px; background: rgba(0,0,0,0.7); color: white; padding: 2px 6px; border-radius: 3px;">3:24</div>
      </button>
      <button type="button" class="pressable-tight" style="aspect-ratio: 1; background: var(--error); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 4px;" onclick={() => alert('Opening photo gallery...')}>
        <div style="font-size: 28px;">❤️</div>
      </button>
    </div>
  </div>

  <div style="padding: 0 16px 16px;">
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 10px;">Sermons</div>
    <div class="card">
      <button type="button" class="schedule-item pressable" style="padding: 14px 16px; cursor: pointer;" onclick={() => alert('Playing sermon...')}>
        <div class="schedule-icon" style="background: var(--primary);">🎧</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Grace in Ordinary Time</div>
          <div class="schedule-item-detail">Fr. Michael · June 8, 2026 · 12 min</div>
        </div>
      </button>
      <button type="button" class="schedule-item pressable" style="padding: 14px 16px; cursor: pointer;" onclick={() => alert('Playing sermon...')}>
        <div class="schedule-icon" style="background: var(--accent-gold);">🎧</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">The Call to Discipleship</div>
          <div class="schedule-item-detail">Fr. Michael · June 1, 2026 · 15 min</div>
        </div>
      </button>
      <button type="button" class="schedule-item pressable" style="padding: 14px 16px; cursor: pointer;" onclick={() => alert('Playing sermon...')}>
        <div class="schedule-icon" style="background: var(--success);">🎧</div>
        <div style="flex: 1;">
          <div class="schedule-item-title">Trinity Sunday Reflection</div>
          <div class="schedule-item-detail">Deacon James · May 25, 2026 · 8 min</div>
        </div>
      </button>
    </div>
  </div>
</div>

<!-- About tab -->
<div class="parish-tab-content" id="parish-tab-about">
  <div style="padding: 16px;">

    <!-- About description -->
    <div style="font-size: 14px; color: var(--text); line-height: 1.7; margin-bottom: 24px;">A welcoming parish in the heart of downtown, serving the community since 1852. Known for beautiful liturgy and active social justice ministry.</div>

    <!-- Ministries grid -->
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 12px;">Ministries & Services</div>
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 24px;">
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">♿</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Accessible</div>
      </button>
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">🧒</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Children's</div>
      </button>
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">🎵</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Choir</div>
      </button>
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">🕊️</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Confession</div>
      </button>
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">🛐</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Adoration</div>
      </button>
      <button type="button" class="pressable-tight" style="background: var(--card); border-radius: 12px; padding: 16px 8px; box-shadow: var(--shadow); text-align: center; cursor: pointer;" onclick={() => showDetail('readings')}>
        <div style="font-size: 24px; margin-bottom: 6px;">🍽️</div>
        <div style="font-size: 11px; font-weight: 600; color: var(--text);">Food Pantry</div>
      </button>
    </div>

    <!-- Clergy & Staff -->
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 12px;">Clergy & Staff</div>
    <div class="card" style="margin-bottom: 24px; overflow: hidden;">
      <!-- Fr. James -->
      <button type="button" class="pressable" aria-expanded={expandedClergy === 'james'} onclick={() => toggleClergy('james')} style="cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 14px; border-bottom: 1px solid var(--border);">
          <div style="width: 44px; height: 44px; background: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; font-weight: 600;">FJ</div>
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 600; color: var(--text);">Fr. James Mitchell</div>
            <div style="font-size: 12px; color: var(--text-secondary);">Pastor</div>
          </div>
          <span style="font-size: 12px; color: var(--text-light);">{expandedClergy === 'james' ? '▾' : '›'}</span>
        </div>
      </button>
        {#if expandedClergy === 'james'}
          <div style="padding: 0 14px 14px; font-size: 13px; color: var(--text-secondary); line-height: 1.6; border-bottom: 1px solid var(--border);">
            <div style="margin-bottom: 8px;">Fr. James has served as pastor of St. Mary's since 2019. He was ordained in 2005 and previously served at St. Patrick's Cathedral and Our Lady of Grace Parish.</div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--primary-soft); color: var(--primary); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Emailing Fr. James...')}>✉️ Email</button>
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--success-light); color: var(--success); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Calling parish office...')}>📞 Call</button>
              <button type="button" class="pressable-inline" style="margin-left: auto; font-size: 12px; color: var(--text-light); cursor: pointer;" onclick={() => expandedClergy = null}>✕ Close</button>
            </div>
          </div>
        {/if}
      <!-- Fr. Michael -->
      <button type="button" class="pressable" aria-expanded={expandedClergy === 'michael'} onclick={() => toggleClergy('michael')} style="cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 14px; border-bottom: 1px solid var(--border);">
          <div style="width: 44px; height: 44px; background: var(--secondary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; font-weight: 600;">MR</div>
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 600; color: var(--text);">Fr. Michael Rodriguez</div>
            <div style="font-size: 12px; color: var(--text-secondary);">Parochial Vicar</div>
          </div>
          <span style="font-size: 12px; color: var(--text-light);">{expandedClergy === 'michael' ? '▾' : '›'}</span>
        </div>
      </button>
        {#if expandedClergy === 'michael'}
          <div style="padding: 0 14px 14px; font-size: 13px; color: var(--text-secondary); line-height: 1.6; border-bottom: 1px solid var(--border);">
            <div style="margin-bottom: 8px;">Fr. Michael joined St. Mary's in 2023 as parochial vicar. A fluent Spanish speaker, he leads the Hispanic ministry and young adult group. Ordained in 2018.</div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--primary-soft); color: var(--primary); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Emailing Fr. Michael...')}>✉️ Email</button>
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--success-light); color: var(--success); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Calling parish office...')}>📞 Call</button>
              <button type="button" class="pressable-inline" style="margin-left: auto; font-size: 12px; color: var(--text-light); cursor: pointer;" onclick={() => expandedClergy = null}>✕ Close</button>
            </div>
          </div>
        {/if}
      <!-- Deacon William -->
      <button type="button" class="pressable" aria-expanded={expandedClergy === 'william'} onclick={() => toggleClergy('william')} style="cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 14px; border-bottom: 1px solid var(--border);">
          <div style="width: 44px; height: 44px; background: var(--success); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; font-weight: 600;">DW</div>
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 600; color: var(--text);">Deacon William Chen</div>
            <div style="font-size: 12px; color: var(--text-secondary);">Permanent Deacon</div>
          </div>
          <span style="font-size: 12px; color: var(--text-light);">{expandedClergy === 'william' ? '▾' : '›'}</span>
        </div>
      </button>
        {#if expandedClergy === 'william'}
          <div style="padding: 0 14px 14px; font-size: 13px; color: var(--text-secondary); line-height: 1.6; border-bottom: 1px solid var(--border);">
            <div style="margin-bottom: 8px;">Deacon William was ordained a permanent deacon in 2020. He oversees baptism preparation and marriage ministry, and serves at the weekend Masses. By day, he's a high school teacher.</div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--primary-soft); color: var(--primary); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Emailing Deacon William...')}>✉️ Email</button>
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--success-light); color: var(--success); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Calling parish office...')}>📞 Call</button>
              <button type="button" class="pressable-inline" style="margin-left: auto; font-size: 12px; color: var(--text-light); cursor: pointer;" onclick={() => expandedClergy = null}>✕ Close</button>
            </div>
          </div>
        {/if}
      <!-- Sarah -->
      <button type="button" class="pressable" aria-expanded={expandedClergy === 'sarah'} onclick={() => toggleClergy('sarah')} style="cursor: pointer;">
        <div style="display: flex; align-items: center; gap: 12px; padding: 14px;">
          <div style="width: 44px; height: 44px; background: var(--stained-amethyst); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; color: white; font-weight: 600;">SK</div>
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 600; color: var(--text);">Sarah Kowalski</div>
            <div style="font-size: 12px; color: var(--text-secondary);">Parish Secretary</div>
          </div>
          <span style="font-size: 12px; color: var(--text-light);">{expandedClergy === 'sarah' ? '▾' : '›'}</span>
        </div>
      </button>
        {#if expandedClergy === 'sarah'}
          <div style="padding: 0 14px 14px; font-size: 13px; color: var(--text-secondary); line-height: 1.6;">
            <div style="margin-bottom: 8px;">Sarah has been the friendly voice at the parish office since 2015. She handles registrations, scheduling, and coordinates volunteer schedules. Available Mon-Fri 9 AM – 4 PM.</div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--primary-soft); color: var(--primary); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Emailing Sarah...')}>✉️ Email</button>
              <button type="button" class="pressable-inline" style="font-size: 12px; background: var(--success-light); color: var(--success); padding: 3px 10px; border-radius: 6px; cursor: pointer;" onclick={() => alert('Calling parish office...')}>📞 Call</button>
              <button type="button" class="pressable-inline" style="margin-left: auto; font-size: 12px; color: var(--text-light); cursor: pointer;" onclick={() => expandedClergy = null}>✕ Close</button>
            </div>
          </div>
        {/if}
    </div>

    <!-- Contact -->
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 12px;">Contact</div>
    <div class="card" style="margin-bottom: 24px;">
      <div class="settings-row"><span class="settings-row-icon">📍</span><span class="settings-row-label">123 Main St, Downtown</span></div>
      <div class="settings-row"><span class="settings-row-icon">📞</span><span class="settings-row-label">(555) 123-4567</span></div>
      <div class="settings-row" style="border-bottom: none;"><span class="settings-row-icon">🌐</span><span class="settings-row-label">stmarys.org</span></div>
    </div>

    <!-- Social Media -->
    <div style="font-weight: 700; font-size: 15px; color: var(--text); margin-bottom: 12px;">Follow Us</div>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px;">
      <button type="button" class="pressable-tight" onclick={() => alert('Opening Instagram...')} style="display: flex; align-items: center; gap: 10px; background: var(--card); border-radius: 12px; padding: 14px; box-shadow: var(--shadow); cursor: pointer;">
        <div style="width: 40px; height: 40px; background: #E1306C; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white;">📸</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text);">Instagram</div>
          <div style="font-size: 11px; color: var(--text-light);">@stmarysdowntown</div>
        </div>
      </button>
      <button type="button" class="pressable-tight" onclick={() => alert('Opening Facebook...')} style="display: flex; align-items: center; gap: 10px; background: var(--card); border-radius: 12px; padding: 14px; box-shadow: var(--shadow); cursor: pointer;">
        <div style="width: 40px; height: 40px; background: #1877F2; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white;">📘</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text);">Facebook</div>
          <div style="font-size: 11px; color: var(--text-light);">/StMarysDowntown</div>
        </div>
      </button>
      <button type="button" class="pressable-tight" onclick={() => alert('Opening YouTube...')} style="display: flex; align-items: center; gap: 10px; background: var(--card); border-radius: 12px; padding: 14px; box-shadow: var(--shadow); cursor: pointer;">
        <div style="width: 40px; height: 40px; background: #FF0000; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white;">▶️</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text);">YouTube</div>
          <div style="font-size: 11px; color: var(--text-light);">/StMarysChurch</div>
        </div>
      </button>
      <button type="button" class="pressable-tight" onclick={() => alert('Opening Flocknote...')} style="display: flex; align-items: center; gap: 10px; background: var(--card); border-radius: 12px; padding: 14px; box-shadow: var(--shadow); cursor: pointer;">
        <div style="width: 40px; height: 40px; background: var(--primary); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; color: white;">✉️</div>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--text);">Flocknote</div>
          <div style="font-size: 11px; color: var(--text-light);">Weekly emails</div>
        </div>
      </button>
    </div>

    <!-- Give button -->
    <div style="padding: 8px 0 16px;">
      <button class="btn btn-gold btn-block" style="font-size: 15px;" onclick={() => navigate('give')}>✦ Give to St. Mary's</button>
    </div>
  </div>
</div>
</div>
</div>
{/if}

<style>
  .detail-overlay {
    background: var(--bg);
  }

  /* Cover image */
  .parish-cover {
    height: 180px;
    background-image: url('https://images.unsplash.com/photo-1560762484-813fc97650a0?w=800');
    background-size: cover;
    background-position: center;
    position: relative;
  }

  .parish-cover-gradient {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.15));
    pointer-events: none;
  }

  .parish-avatar {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    border: 4px solid white;
    background: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    color: white;
    box-shadow: 0 0 0 2px rgba(212,160,84,0.3), 0 4px 16px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,0.2);
  }

  /* Key info cards */
  .info-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 16px;
  }

  .info-card {
    background: var(--card);
    border-radius: var(--radius);
    padding: 14px;
    box-shadow: var(--shadow);
    text-align: center;
  }

  .info-card-icon {
    font-size: 20px;
    margin-bottom: 4px;
  }

  .info-card-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .info-card-value {
    font-size: 14px;
    font-weight: 700;
    color: var(--text);
    margin-top: 2px;
  }

  /* ===== DESKTOP: full website layout ===== */
  @media (min-width: 1024px) {
    /* Hero: full-width cover with overlaid content */
    .parish-cover {
      height: 340px;
    }

    .parish-cover-gradient {
      background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.6) 100%);
    }

    /* Hide mobile profile elements */
    .parish-avatar {
      display: none;
    }

    /* Hero overlaid text — targets the profile info bar */
    #detail-parish > div > div:nth-child(4) {
      position: absolute !important;
      top: 200px !important;
      left: 0 !important;
      right: 0 !important;
      z-index: 10 !important;
      background: transparent !important;
      color: white !important;
      text-align: left !important;
      padding: 0 32px !important;
    }

    #detail-parish > div > div:nth-child(4) div {
      color: white !important;
    }

    /* Action buttons row — overlaid on hero */
    #detail-parish > div > div:nth-child(5) {
      position: absolute !important;
      bottom: 24px !important;
      left: 32px !important;
      right: 32px !important;
      z-index: 10 !important;
    }

    /* Remove the header gradient and make it clean */
    .detail-header {
      position: absolute !important;
      background: transparent !important;
      backdrop-filter: none !important;
    }
    .detail-header .back-btn {
      background: rgba(0,0,0,0.3) !important;
      color: white !important;
      backdrop-filter: blur(4px) !important;
    }

    /* Hide tabs bar — show all content inline */
    #detail-parish > div > div:nth-child(7) {
      display: none !important;
    }

    /* Show ALL tab content simultaneously */
    .parish-tab-content {
      display: block !important;
    }

    /* Layout sections as a proper website */
    #detail-parish .detail-body > div {
      padding: 0 24px !important;
    }

    /* Schedule: two columns (today + week view side by side) */
    #parish-tab-schedule {
      display: grid !important;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      padding: 24px !important;
    }

    /* Hide schedule view toggle and filter bar */
    #parish-tab-schedule > div > div:first-child,
    #parish-tab-schedule > div > div:nth-child(2) {
      display: none !important;
    }

    /* Show daily and weekly side by side */
    #sched-daily {
      display: block !important;
    }
    #sched-weekly {
      display: block !important;
    }

    /* Give button in schedule section */
    #parish-tab-schedule > div > div:last-child {
      grid-column: 1 / -1;
    }

    /* Media tab: 3-column grid */
    #parish-tab-media {
      padding: 24px !important;
    }
    #parish-tab-media > div:first-child > div {
      grid-template-columns: repeat(6, 1fr) !important;
    }

    /* About tab: multi-column layout */
    #parish-tab-about > div {
      padding: 24px !important;
    }

    /* Clergy: horizontal row */
    #detail-parish .card:has(.settings-row) {
      margin: 0 !important;
    }

    /* Info cards stay the same but wider */
    .info-grid {
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
      padding: 24px 32px;
    }

    .info-card {
      padding: 16px;
    }
  }
</style>
