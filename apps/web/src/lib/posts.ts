import { create } from 'zustand';

import type { FeedPost } from './types';

import { FEED_POSTS } from './data';

// The feed is demo data. Comments written in this session are kept beside it,
// keyed by post, so the detail page and the feed's counts both see them.
const useAdded = create<Record<string, string[]>>(() => ({}));

export const findPost = (id: string | null): FeedPost | null =>
  FEED_POSTS.find((p) => p.id === id) ?? null;

const NONE: string[] = [];

/** A post's comments, including any written this session. */
export function useComments(post: FeedPost) {
  const added = useAdded((all) => all[post.id] ?? NONE);
  return { list: [...post.commentList, ...added], count: post.comments + added.length };
}

export function addComment(post: FeedPost, text: string) {
  useAdded.setState((all) => ({ [post.id]: [...(all[post.id] ?? []), text] }));
}

/** "Margaret R." -> "MR" */
export const initials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0] ?? '')
    .join('');
