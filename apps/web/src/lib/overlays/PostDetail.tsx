import { useState, type FormEvent } from 'react';
import { Cell, Field, Stack, Avatar, Button, ListSection } from '@ex-operato/design-kit';

import type { FeedPost } from '../types';

import { useApp } from '../state';
import { COMMENT_NAMES } from '../data';
import { findPost, addComment, useComments } from '../posts';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';

export default function PostDetail() {
  const post = findPost(useApp((s) => s.selectedPostId));
  return (
    <DetailPage id="post-view" title="Post">
      {post && <PostBody key={post.id} post={post} />}
    </DetailPage>
  );
}

function PostBody(props: { post: FeedPost }) {
  const p = props.post;
  const comments = useComments(p);
  const [draft, setDraft] = useState('');

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    addComment(p, text);
    setDraft('');
  }

  return (
    <>
      <ListSection>
        <Cell
          lead={<EmojiTile emoji={p.avatar} color={p.gradient} size={40} round />}
          title={p.author}
          detail={p.time}
        />
        <TextCell>{p.text}</TextCell>
        <Cell
          detail={
            <>
              ❤️ <strong>{p.likes}</strong> likes · 💬 <strong>{comments.count}</strong> comments
            </>
          }
        />
      </ListSection>

      <ListSection title="Comments">
        {comments.list.map((comment, i) => {
          const name = COMMENT_NAMES[i % COMMENT_NAMES.length] ?? 'Parishioner';
          return (
            <Cell
              key={i}
              lead={<Avatar name={name} size={28} />}
              title={name}
              detail={comment}
              stack
            />
          );
        })}
      </ListSection>

      <form className="of-comment-form" onSubmit={send}>
        <Stack gap={8}>
          <Field
            outline
            placeholder="Write a comment..."
            aria-label="Write a comment"
            value={draft}
            onChange={(e) => setDraft(e.currentTarget.value)}
          />
          <Button type="submit" disabled={!draft.trim()}>
            Send
          </Button>
        </Stack>
      </form>
    </>
  );
}
