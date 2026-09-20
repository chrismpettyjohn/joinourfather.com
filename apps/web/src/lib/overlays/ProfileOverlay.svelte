<script lang="ts">
  import { activeDetail, hideDetail, showDetail } from '../stores';
  import { PROFILES } from '../data';

  function goBack() {
    hideDetail($activeDetail!);
  }

  function isProfileDetail(val: string | null): val is string {
    return !!val && (val.startsWith('person-margaret') || val.startsWith('person-teresa') || val.startsWith('group-choir') || val.startsWith('group-svdp'));
  }

  $: profileKey = isProfileDetail($activeDetail) ? $activeDetail : null;
  $: profile = profileKey ? PROFILES[profileKey] : null;
</script>

{#if profile}
  <div style="background:var(--bg);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <!-- Gradient Header -->
    <div style="background:{profile.gradient};padding:50px 20px 32px;text-align:center;color:white;">
      <div style="display:flex;align-items:center;margin-bottom:12px;margin-left:-8px;">
        <button onclick={goBack} style="width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,0.2);cursor:pointer;font-size:18px;color:white;display:flex;align-items:center;justify-content:center;flex-shrink:0;">←</button>
      </div>
      <div style="width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,0.25);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:700;color:white;margin:0 auto 12px;border:3px solid rgba(255,255,255,0.4);">{profile.initials}</div>
      <div style="font-size:24px;font-weight:700;letter-spacing:-0.3px;">{profile.name}</div>
      <div style="font-size:14px;opacity:0.8;margin-top:4px;font-weight:500;">{profile.parish} · Member since {profile.memberSince}</div>
    </div>

    <!-- Bio -->
    <div style="padding:20px 16px 4px;">
      <div style="background:var(--card);border-radius:14px;padding:18px;margin-bottom:16px;box-shadow:0 1px 6px rgba(0,0,0,0.04);">
        <div style="font-size:13px;line-height:1.7;color:var(--text-secondary);">{profile.bio}</div>
      </div>

      <!-- Stats -->
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;">
        <div style="background:var(--card);border-radius:12px;padding:14px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.04);">
          <div style="font-size:20px;font-weight:700;color:var(--primary);">{profile.posts}</div>
          <div style="font-size:11px;color:var(--text-light);margin-top:2px;">Posts</div>
        </div>
        <div style="background:var(--card);border-radius:12px;padding:14px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.04);">
          <div style="font-size:20px;font-weight:700;color:var(--primary);">{profile.prayers}</div>
          <div style="font-size:11px;color:var(--text-light);margin-top:2px;">Prayers</div>
        </div>
        <div style="background:var(--card);border-radius:12px;padding:14px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,0.04);">
          <div style="font-size:20px;font-weight:700;color:var(--primary);">{profile.events}</div>
          <div style="font-size:11px;color:var(--text-light);margin-top:2px;">Events</div>
        </div>
      </div>

      <!-- Recent Posts -->
      <div style="font-size:16px;font-weight:700;color:var(--primary);margin-bottom:8px;">Recent Activity</div>
      {#each profile.recentPosts as text}
        <div style="background:var(--card);border-radius:12px;padding:12px 14px;margin-bottom:6px;font-size:13px;line-height:1.5;color:var(--text);box-shadow:0 1px 4px rgba(0,0,0,0.04);">
          {text}
        </div>
      {/each}
    </div>

    <div style="height:32px;"></div>
  </div>
{/if}
