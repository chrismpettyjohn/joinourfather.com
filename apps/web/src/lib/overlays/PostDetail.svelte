<script lang="ts">
  import { activeDetail, hideDetail, selectedPostId } from '../stores';
  import { FEED_POSTS, COMMENT_NAMES, COMMENT_GRADIENTS } from '../data';

  let commentText = '';

  $: post = FEED_POSTS.find(p => p.id === $selectedPostId) || null;

  function goBack() {
    hideDetail('post-view');
  }

  function addComment() {
    if (commentText.trim() && post) {
      post.commentList.push(commentText.trim());
      post.comments += 1;
      commentText = '';
      post = post;
    }
  }
</script>

{#if $activeDetail === 'post-view' && post}
  <div style="background:var(--bg);font-family:inherit;">
    <!-- Header -->
    <div style="display:flex;align-items:center;padding:12px 16px;background:var(--card);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:10;">
      <button onclick={goBack} style="width:40px;height:40px;border-radius:50%;border:none;background:var(--bg);cursor:pointer;font-size:18px;color:var(--text);display:flex;align-items:center;justify-content:center;flex-shrink:0;">←</button>
      <div style="font-size:17px;font-weight:700;color:var(--primary);margin-left:10px;">Post</div>
    </div>

    <div style="padding:16px;flex:1;">
      <!-- Author Header -->
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
        <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,{post.gradient});display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:white;flex-shrink:0;">{post.avatar}</div>
        <div>
          <div style="font-weight:700;font-size:14px;color:var(--primary);">{post.author}</div>
          <div style="font-size:11px;color:var(--text-light);margin-top:1px;">{post.time}</div>
        </div>
      </div>

      <!-- Post Text -->
      <div style="font-size:14px;line-height:1.6;color:var(--text);margin-bottom:14px;">
        {post.text}
      </div>

      <!-- Like/Comment Stats -->
      <div style="display:flex;align-items:center;gap:16px;padding:10px 0;border-top:1px solid var(--border);border-bottom:1px solid var(--border);margin-bottom:14px;">
        <span style="font-size:13px;color:var(--text-secondary);">❤️ <strong>{post.likes}</strong> likes</span>
        <span style="font-size:13px;color:var(--text-secondary);">💬 <strong>{post.comments}</strong> comments</span>
      </div>

      <!-- Comments -->
      <div style="font-weight:700;font-size:15px;color:var(--primary);margin-bottom:10px;">Comments</div>
      {#each post.commentList as comment, i}
        <div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);">
          <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,{COMMENT_GRADIENTS[i % COMMENT_GRADIENTS.length]});display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;color:white;flex-shrink:0;margin-top:2px;">
            {COMMENT_NAMES[i % COMMENT_NAMES.length].split(' ').map(n => n[0]).join('')}
          </div>
          <div style="flex:1;">
            <div style="font-size:12px;font-weight:600;color:var(--primary);">{COMMENT_NAMES[i % COMMENT_NAMES.length]}</div>
            <div style="font-size:13px;color:var(--text);line-height:1.4;margin-top:1px;">{comment}</div>
          </div>
        </div>
      {/each}
    </div>

    <!-- Comment Input -->
    <div style="border-top:1px solid var(--border);padding:10px 16px;background:var(--card);display:flex;gap:8px;flex-shrink:0;">
      <input bind:value={commentText} placeholder="Write a comment..." style="flex:1;padding:9px 14px;border-radius:20px;border:1px solid var(--border);font-size:13px;font-family:inherit;outline:none;background:var(--bg);color:var(--text);" />
      <button onclick={addComment} style="background:var(--primary);color:white;border:none;border-radius:20px;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;flex-shrink:0;">Send</button>
    </div>
  </div>
{/if}
