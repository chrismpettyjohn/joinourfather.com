import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { CreatePostInput, CreateCommentInput, PostWire, CommentWire, LikeWire, PaginatedWire, PaginationWire, LikeResponseWire, UnlikeResponseWire } from '@parishhaven/types';
import { PostEntity } from '../database/entities/post.entity';
import { CommentEntity } from '../database/entities/comment.entity';
import { LikeEntity } from '../database/entities/like.entity';

export class CreatePostInputDTO implements CreatePostInput {
  @IsString()
  @IsNotEmpty()
  parishId!: string;

  @IsString()
  @IsNotEmpty()
  text!: string;

  @IsBoolean()
  @IsOptional()
  hasPhotos?: boolean;
}

export class CreateCommentInputDTO implements CreateCommentInput {
  @IsString()
  @IsNotEmpty()
  text!: string;
}

export class PostWireDTO implements PostWire {
  id!: string;
  authorId!: string;
  authorName!: string;
  authorAvatar!: string;
  authorGradient!: string;
  parishId!: string;
  text!: string;
  likes!: number;
  comments!: number;
  time!: string;
  likedBy!: string[];
  commentList!: string[];
  hasPhotos!: boolean;
  createdAt!: string;

  static fromEntity(
    post: PostEntity,
    timeAgo: string,
    likesCount?: number,
    commentsCount?: number,
    likedBy: string[] = [],
    commentList: string[] = [],
  ): PostWireDTO {
    return {
      id: post.id,
      authorId: post.authorId,
      authorName: post.author?.name || '',
      authorAvatar: post.author?.avatar || '',
      authorGradient: 'var(--primary), var(--accent-gold)',
      parishId: post.parishId,
      text: post.text,
      likes: likesCount ?? (post as any).likeCount ?? 0,
      comments: commentsCount ?? (post as any).commentCount ?? 0,
      time: timeAgo,
      likedBy,
      commentList,
      hasPhotos: post.hasPhotos,
      createdAt: post.createdAt.toISOString(),
    };
  }
}

export class CommentWireDTO implements CommentWire {
  id!: string;
  postId!: string;
  userId!: string;
  userName!: string;
  userAvatar!: string;
  text!: string;
  createdAt!: string;

  static fromEntity(comment: CommentEntity): CommentWireDTO {
    return {
      id: comment.id,
      postId: comment.postId,
      userId: comment.userId,
      userName: comment.user?.name || '',
      userAvatar: comment.user?.avatar || '',
      text: comment.text,
      createdAt: comment.createdAt.toISOString(),
    };
  }
}

export class LikeWireDTO implements LikeWire {
  id!: string;
  postId!: string;
  userId!: string;
  userName!: string;
  createdAt!: string;

  static fromEntity(like: LikeEntity): LikeWireDTO {
    return {
      id: like.id,
      postId: like.postId,
      userId: like.userId,
      userName: like.user?.name || '',
      createdAt: like.createdAt.toISOString(),
    };
  }
}

export class LikeResponseWireDTO implements LikeResponseWire {
  liked!: boolean;
}

export class UnlikeResponseWireDTO implements UnlikeResponseWire {
  unliked!: boolean;
}
