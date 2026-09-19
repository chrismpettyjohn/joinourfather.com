import type {
  PostWire,
  FeedWire,
  CommentWire,
  LikeWire,
  CreatePostInput,
  CreateCommentInput,
  LikeResponseWire,
  UnlikeResponseWire,
} from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class PostSDK extends BaseSDK {
  getFeed(parishId?: string, page = 1, pageSize = 20) {
    return this.get<FeedWire>(`/post${this.query({ page, pageSize, parishId })}`);
  }

  getPost(id: string) {
    return this.get<PostWire>(`/post/${id}`);
  }

  createPost(input: CreatePostInput) {
    return this.post<PostWire>('/post', input);
  }

  likePost(id: string) {
    return this.post<LikeResponseWire>(`/post/${id}/like`);
  }

  unlikePost(id: string) {
    return this.delete<UnlikeResponseWire>(`/post/${id}/like`);
  }

  getLikes(postId: string) {
    return this.get<LikeWire[]>(`/post/${postId}/likes`);
  }

  getComments(postId: string) {
    return this.get<CommentWire[]>(`/post/${postId}/comments`);
  }

  addComment(postId: string, input: CreateCommentInput) {
    return this.post<CommentWire>(`/post/${postId}/comments`, input);
  }
}
