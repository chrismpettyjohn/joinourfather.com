<script lang="ts">
  import { showDetail, showPostDetail, showLikedBy, showProfile, sharePost } from '../stores';

  export let pid: string = '';
  export let avatar: string = '';
  export let avatarBg: string = '';
  export let name: string = '';
  export let time: string = '';
  export let text: string = '';
  export let likes: number = 0;
  export let likedBy: string[] = [];
  export let comments: number = 0;
  export let profileType: 'parish' | 'person' | 'group' = 'parish';
  export let profileId: string = '';
  export let hasPhotos: boolean = false;

  function openProfile() {
    if (profileType === 'parish') showDetail('parish');
    else showProfile(profileId);
  }
</script>

<div class="card" style="margin-bottom: 10px; padding: 0; overflow: hidden;">
  <div style="display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px;">
    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, {avatarBg}); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; cursor: pointer;" onclick={openProfile}>{avatar}</div>
    <div style="flex: 1; cursor: pointer;" onclick={openProfile}>
      <div style="font-size: 13px; font-weight: 600;">{name}</div>
      <div style="font-size: 11px; color: var(--text-light);">{time}</div>
    </div>
    <div style="font-size: 16px; color: var(--text-light); cursor: pointer;">⋯</div>
  </div>
  <div style="padding: 0 14px 10px; cursor: pointer;" onclick={() => showPostDetail(pid)}>
    <div style="font-size: 14px; line-height: 1.4;">{text}</div>
  </div>
  {#if hasPhotos}
    <div onclick={() => showDetail('parish')} style="margin: 0 14px; border-radius: 10px; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px;">
      <div style="aspect-ratio: 1; background: #E8DCC8; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
      <div style="aspect-ratio: 1; background: #D4E8D0; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
      <div style="aspect-ratio: 1; background: #D8DCE8; display: flex; align-items: center; justify-content: center; font-size: 20px;">📸</div>
    </div>
  {/if}
  <div style="display: flex; align-items: center; gap: 16px; padding: 10px 14px 12px; font-size: 13px; color: var(--text-light);">
    <span style="cursor: pointer;" onclick={() => showLikedBy(likedBy)}>🤍 {likes}</span>
    <span style="cursor: pointer;" onclick={() => showPostDetail(pid)}>💬 {comments}</span>
    <span style="cursor: pointer;" onclick={() => sharePost()}>Share</span>
  </div>
</div>
