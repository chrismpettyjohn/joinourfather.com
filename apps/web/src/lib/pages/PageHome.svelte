<script lang="ts">
  import { showDetail, navigate, showPostDetail, showLikedBy, showProfile, sharePost, openParishPicker, featureFlags, todaySaint, loadSaintDetails } from '../stores';
</script>

<div class="app-page active">
<!-- Hero header -->
<div class="page-hero">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
    <div>
      <div style="font-size: 14px; color: var(--accent-gold-light); text-transform: uppercase; letter-spacing: 1px;">Friday, June 12</div>
      <div style="font-size: 15px; color: rgba(255,255,255,0.8); margin-top: 2px;">10th Week in Ordinary Time</div>
    </div>
    <button type="button" class="pressable-tight" style="width: 44px; height: 44px; background: rgba(255,255,255,0.15); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; cursor: pointer;" onclick={() => showDetail('notifications')}>🔔</button>
  </div>
  <button type="button" class="pressable" onclick={() => openParishPicker()} style="background: rgba(255,255,255,0.12); border-radius: 14px; padding: 12px; display: flex; align-items: center; gap: 12px; cursor: pointer; border: 1px solid rgba(255,255,255,0.1);">
    <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--accent-gold), #C89530); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;">⛪</div>
    <div style="flex: 1; min-width: 0;">
      <div id="parish-selector-name" style="font-weight: 600; font-size: 15px; color: white;">St. Mary's</div>
      <div id="parish-selector-detail" style="font-size: 12px; color: rgba(255,255,255,0.6); margin-top: 1px;">0.3 mi · Home</div>
    </div>
    <div style="display: flex; align-items: center; gap: 6px;">
      <span style="font-size: 10px; background: rgba(255,255,255,0.2); color: white; padding: 2px 8px; border-radius: 6px; font-weight: 600;">HOME</span>
      <div style="color: rgba(255,255,255,0.5); font-size: 12px;">▾</div>
    </div>
  </button>
  <button type="button" class="pressable" onclick={() => { if ($todaySaint) { loadSaintDetails($todaySaint.id); } showDetail('saint'); }} style="margin-top: 8px; background: rgba(255,255,255,0.06); border-radius: 10px; padding: 8px 12px; display: flex; align-items: center; gap: 8px; cursor: pointer;">
    <div style="font-size: 14px; opacity: 0.7;">{$todaySaint ? $todaySaint.avatar : '🕯️'}</div>
    <div style="font-size: 12px; color: rgba(255,255,255,0.6); flex: 1;">Feast of {$todaySaint ? $todaySaint.name : 'St. Onuphrius'}</div>
    <div style="color: rgba(255,255,255,0.4); font-size: 12px;">›</div>
  </button>
</div>

<!-- What's On Today -->
<div style="padding: 4px 16px 0;">
  <div class="section-title" style="margin-bottom: 10px;">What's On Today</div>
</div>

<!-- Starting Soon card -->
<button type="button" class="starting-soon-card pressable" onclick={() => showDetail('parish')}>
  <div class="starting-soon-badge">Starting Soon</div>
  <div style="display: flex; align-items: center; gap: 10px; margin-top: 4px;">
    <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), var(--accent-gold)); font-size: 16px;">✝️</div>
    <div style="flex: 1;">
      <div style="font-size: 15px; font-weight: 600; color: var(--text);">Daily Mass</div>
      <div style="font-size: 13px; color: var(--text-secondary);">12:10 PM · St. Mary's · 0.3 mi</div>
    </div>
    <span class="btn btn-gold btn-sm" style="font-size: 13px; padding: 6px 14px; min-height: 44px;">Go</span>
  </div>
</button>

<!-- Schedule -->
<div class="card">
  <button type="button" class="schedule-item pressable" onclick={() => showDetail('parish')}>
    <div class="schedule-icon" style="background: linear-gradient(135deg, var(--secondary), var(--accent-blue));">🕊️</div>
    <div style="flex: 1;">
      <div class="schedule-item-title">Confession</div>
      <div class="schedule-item-detail">3:00 – 4:00 PM · St. Mary's</div>
    </div>
    <div class="schedule-item-time">in 2h</div>
  </button>
  <button type="button" class="schedule-item pressable" onclick={() => showDetail('parish')}>
    <div class="schedule-icon" style="background: linear-gradient(135deg, #059669, #34D399);">🛐</div>
    <div style="flex: 1;">
      <div class="schedule-item-title">Adoration</div>
      <div class="schedule-item-detail">5:00 PM · St. Joseph's · 1.2 mi</div>
    </div>
    <div class="schedule-item-time">in 4h</div>
  </button>
  <button type="button" class="schedule-item pressable" onclick={() => showDetail('parish')}>
    <div class="schedule-icon" style="background: linear-gradient(135deg, var(--primary), #2D2378);">✝️</div>
    <div style="flex: 1;">
      <div class="schedule-item-title">Evening Mass</div>
      <div class="schedule-item-detail">5:30 PM · St. Mary's · 0.3 mi</div>
    </div>
    <div class="schedule-item-time">in 5h</div>
  </button>
</div>

{#if $featureFlags['enable-posts']}
<!-- Parish Feed -->
<div style="padding: 0 16px;">
  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">Parish Feed</div>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, var(--primary), var(--accent-gold)); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; cursor: pointer;" onclick={() => showDetail('parish')}>⛪</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showDetail('parish')}>
      <div style="font-size: 13px; font-weight: 600;">St. Mary's</div>
      <div style="font-size: 11px; color: var(--text-light);">2 hours ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p1')}>
    <div style="font-size: 14px; line-height: 1.4;">Fr. Jim's homily from this morning — "We are not called to be perfect, but to be faithful." What a beautiful reminder.</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Margaret R.', 'Teresa K.', 'David C.', 'Michael S.'])}>🤍 24</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p1')}>💬 3</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, #E8D5B0, #C9A84C); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; color: white; font-weight: 600; cursor: pointer;" onclick={() => showProfile('person-margaret')}>MR</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showProfile('person-margaret')}>
      <div style="font-size: 13px; font-weight: 600;">Margaret R.</div>
      <div style="font-size: 11px; color: var(--text-light);">St. Mary's · 1 hour ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p2')}>
    <div style="font-size: 14px; line-height: 1.4;">The flowers at the Lady Shrine this week are in honor of my mother's birthday. She loved this parish so much. 💐</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Teresa K.', 'David C.', 'Michael S.'])}>🤍 31</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p2')}>💬 5</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, #7C3AED, #A78BFA); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; color: white; cursor: pointer;" onclick={() => showProfile('group-choir')}>🎵</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showProfile('group-choir')}>
      <div style="font-size: 13px; font-weight: 600;">St. Mary's Choir</div>
      <div style="font-size: 11px; color: var(--text-light);">4 hours ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p3')}>
    <div style="font-size: 14px; line-height: 1.4;">Rehearsal tonight at 6:30 for Sunday's hymns! We're learning "Here I Am, Lord" — all voices welcome, no experience needed.</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Margaret R.', 'David C.'])}>🤍 18</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p3')}>💬 7</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, #059669, #34D399); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; cursor: pointer;" onclick={() => showDetail('parish')}>⛪</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showDetail('parish')}>
      <div style="font-size: 13px; font-weight: 600;">Cathedral of St. Patrick</div>
      <div style="font-size: 11px; color: var(--text-light);">5 hours ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p4')}>
    <div style="font-size: 14px; line-height: 1.4;">Update: the Cathedral roof repair is ahead of schedule! Masses will continue as normal this weekend. Thank you for your patience. 🙏</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Teresa K.', 'Michael S.', 'David C.'])}>🤍 41</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p4')}>💬 8</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, #DB2777, #F472B6); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; color: white; font-weight: 600; cursor: pointer;" onclick={() => showProfile('person-teresa')}>TK</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showProfile('person-teresa')}>
      <div style="font-size: 13px; font-weight: 600;">Teresa K.</div>
      <div style="font-size: 11px; color: var(--text-light);">Cathedral of St. Patrick · 6 hours ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p5')}>
    <div style="font-size: 14px; line-height: 1.4;">Still riding the high from last night's Adoration. The silence was exactly what I needed. Anyone else been going?</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Margaret R.', 'David C.', 'Michael S.'])}>🤍 56</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p5')}>💬 14</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, #2563EB, #60A5FA); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; color: white; cursor: pointer;" onclick={() => showProfile('group-svdp')}>🛐</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showProfile('group-svdp')}>
      <div style="font-size: 13px; font-weight: 600;">St. Vincent de Paul Society</div>
      <div style="font-size: 11px; color: var(--text-light);">St. Joseph's · 8 hours ago</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p6')}>
    <div style="font-size: 14px; line-height: 1.4;">Canned goods drive this Saturday 9–12! Drop off at the parish hall. Most needed: tuna, peanut butter, pasta. Thank you for your generosity.</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 0 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Teresa K.', 'David C.', 'Margaret R.', 'Michael S.'])}>🤍 89</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p6')}>💬 22</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <button type="button" class="pressable-tight" style="width: 32px; height: 32px; background: linear-gradient(135deg, var(--secondary), var(--accent-blue)); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; cursor: pointer;" onclick={() => showDetail('parish')}>⛪</button>
    <button type="button" class="pressable-tight" style="flex: 1; cursor: pointer;" onclick={() => showDetail('parish')}>
      <div style="font-size: 13px; font-weight: 600;">St. Joseph's Chapel</div>
      <div style="font-size: 11px; color: var(--text-light);">Yesterday</div>
    </button>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <button type="button" class="pressable" style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail('p7')}>
    <div style="font-size: 14px; line-height: 1.4;">Photos from the parish picnic are here! Over 80 families joined us — what a blessing to see our community together.</div>
  </button>
  <button type="button" class="pressable" onclick={() => showDetail('parish')} style="margin: 0 14px; border-radius: 10px; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px;">
    <div style="aspect-ratio: 1; background: #E8DCC8; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
    <div style="aspect-ratio: 1; background: #D4E8D0; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
    <div style="aspect-ratio: 1; background: #D8DCE8; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
  </button>
  <div style="display: flex; align-items: center; gap: 16px; padding: 10px 14px 12px; font-size: 13px; color: var(--text-light);">
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showLikedBy(['Margaret R.', 'Teresa K.', 'David C.', 'Michael S.'])}>🤍 67</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => showPostDetail('p7')}>💬 12</button>
    <button type="button" class="pressable-inline" style="cursor: pointer;" onclick={() => sharePost()}>Share</button>
  </div>
</div>

<div style="height: 24px;"></div>
{:else}
  <!-- Content shown when feed is disabled -->
  
  <!-- Daily Gospel / Readings Card -->
  <div style="padding: 16px 16px 4px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">Daily Scripture</div>
  </div>
  <button type="button" class="card card-padded pressable" style="margin: 0 16px 12px; border-left: 4px solid var(--accent-gold); cursor: pointer;" onclick={() => showDetail('readings')}>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
      <span style="font-size: 11px; background: rgba(212,160,84,0.1); color: var(--accent-gold); padding: 3px 8px; border-radius: 6px; font-weight: 700; letter-spacing: 0.5px;">DAILY GOSPEL</span>
      <span style="font-size: 11px; color: var(--text-light); font-weight: 600;">Matthew 5:17-19</span>
    </div>
    <p style="font-size: 14px; color: var(--text); line-height: 1.6; font-style: italic; font-weight: 500; margin-bottom: 12px;">
      "Do not think that I have come to abolish the law or the prophets. I have come not to abolish but to fulfill."
    </p>
    <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--accent-gold);">
      <span>Read full readings</span>
      <span>›</span>
    </div>
  </button>

  <!-- Saint of the Day Card -->
  <div style="padding: 8px 16px 4px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">Saint of the Day</div>
  </div>
  <button type="button" class="card pressable" style="margin: 0 16px 16px; overflow: hidden; display: flex; flex-direction: column; cursor: pointer;" onclick={() => { if ($todaySaint) { loadSaintDetails($todaySaint.id); } showDetail('saint'); }}>
    <div style="height: 90px; background: linear-gradient(135deg, var(--accent-gold), #C89530); display: flex; align-items: center; padding: 16px; gap: 14px; position: relative;">
      <div style="position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.2) 0%, transparent 60%);"></div>
      <div style="width: 46px; height: 46px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 2px solid rgba(255,255,255,0.3); z-index: 1;">{$todaySaint ? $todaySaint.avatar : '🕯️'}</div>
      <div style="z-index: 1;">
        <div style="font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: var(--primary);">{$todaySaint ? $todaySaint.name : 'St. Onuphrius'}</div>
        <div style="font-size: 11px; color: rgba(27,20,100,0.6); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Feast Day · {$todaySaint ? $todaySaint.feastDate : 'June 12'}</div>
      </div>
    </div>
    <div style="padding: 14px; background: var(--card);">
      <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 12px; font-style: italic; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
        "{$todaySaint ? $todaySaint.prayer : 'O St. Onuphrius, you who abandoned all worldly pursuits to seek God alone...'}"
      </p>
      <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 600; color: var(--accent-gold);">
        <span>Read biography & prayer</span>
        <span>›</span>
      </div>
    </div>
  </button>

  <!-- Pilgrimage Passport progress summary -->
  <div style="padding: 8px 16px 4px;">
    <div class="section-title" style="margin-bottom: 0; padding: 0;">My Pilgrimage Progress</div>
  </div>
  <button type="button" class="card card-padded pressable" style="margin: 0 16px 24px; cursor: pointer; background: linear-gradient(135deg, rgba(27,20,100,0.02), rgba(212,160,84,0.02)); border: 1.5px dashed var(--border);" onclick={() => navigate('settings')}>
    <div style="display: flex; align-items: center; gap: 14px;">
      <div style="width: 44px; height: 44px; background: var(--bg-warm); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px;">🗺️</div>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 700; color: var(--text);">Collect stamp badges</div>
        <div style="font-size: 12px; color: var(--text-secondary);">Check in at parishes to build your personal passport.</div>
      </div>
      <span style="font-size: 16px; color: var(--text-light);">›</span>
    </div>
  </button>
  <div style="height: 24px;"></div>
{/if}
</div>
