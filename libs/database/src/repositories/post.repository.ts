import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { LikeEntity } from '../entities/like.entity';
import { PostEntity } from '../entities/post.entity';
import { CommentEntity } from '../entities/comment.entity';

@Injectable()
export class PostRepository extends BaseRepository<PostEntity> {
  constructor(dataSource: DataSource) {
    super(PostEntity, dataSource);
  }

  async getFeed(
    parishId?: string,
    page = 1,
    pageSize = 20,
  ): Promise<{ data: PostEntity[]; total: number }> {
    const query = this.createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.parish', 'parish')
      .orderBy('post.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    if (parishId) {
      query.where('post.parishId = :parishId', { parishId });
    }

    const [data, total] = await query.getManyAndCount();
    const postIds = data.map((post) => post.id);
    const [likeCounts, commentCounts] = await Promise.all([
      this.countByPost(LikeEntity, postIds),
      this.countByPost(CommentEntity, postIds),
    ]);

    for (const post of data) {
      post.likeCount = likeCounts.get(post.id) ?? 0;
      post.commentCount = commentCounts.get(post.id) ?? 0;
    }

    return { data, total };
  }

  // TypeORM 1 removed loadRelationCountAndMap. One grouped query per relation
  // for the whole page replaces it.
  private async countByPost(
    entity: typeof LikeEntity | typeof CommentEntity,
    postIds: readonly string[],
  ): Promise<Map<string, number>> {
    if (postIds.length === 0) return new Map();

    const rows = await this.manager
      .createQueryBuilder(entity, 'child')
      .select('child.postId', 'postId')
      .addSelect('COUNT(*)', 'count')
      .where('child.postId IN (:...postIds)', { postIds })
      .groupBy('child.postId')
      .getRawMany<{ postId: string; count: string }>();

    return new Map(rows.map((row) => [row.postId, Number(row.count)]));
  }

  async getPostWithRelations(postId: string): Promise<PostEntity | null> {
    return this.findOne({
      where: { id: postId },
      relations: { author: true, parish: true },
    });
  }
}
