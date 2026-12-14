import { Cell, Group } from '@ex-operato/design-kit';

import type { FeedPost } from '../types';

import { EmojiTile } from './ui';
import { useComments } from '../posts';
import { sharePost, showLikedBy, showParish, showProfile, showPostDetail } from '../state';

const PHOTOS = ['#E8DCC8', '#D4E8D0', '#E4DDCF'];

export function PostCard(props: { post: FeedPost }) {
  const comments = useComments(props.post);
  const openProfile = () =>
    props.post.profileType === 'parish'
      ? showParish(props.post.profileId)
      : showProfile(props.post.profile);

  return (
    <Group className="of-post">
      <Cell
        lead={<EmojiTile emoji={props.post.avatar} color={props.post.gradient} size={32} round />}
        title={props.post.author}
        detail={props.post.time}
        onClick={openProfile}
      />
      <button type="button" className="of-post-text" onClick={() => showPostDetail(props.post.id)}>
        {props.post.text}
      </button>
      {props.post.hasPhotos && (
        <button
          type="button"
          className="of-post-photos"
          aria-label="Open the parish photos"
          onClick={() => showParish(props.post.profileId)}
        >
          {PHOTOS.map((bg) => (
            <span key={bg} style={{ background: bg }}>
              📸
            </span>
          ))}
        </button>
      )}
      <div className="of-post-actions">
        <button type="button" onClick={() => showLikedBy(props.post.likedBy)}>
          🤍 {props.post.likes}
        </button>
        <button type="button" onClick={() => showPostDetail(props.post.id)}>
          💬 {comments.count}
        </button>
        <button type="button" onClick={() => sharePost()}>
          Share
        </button>
      </div>
    </Group>
  );
}
