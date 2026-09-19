import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { PostEntity } from '../entities/post.entity';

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
      .loadRelationCountAndMap('post.likeCount', 'post.likes')
      .loadRelationCountAndMap('post.commentCount', 'post.comments')
      .orderBy('post.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    if (parishId) {
      query.where('post.parishId = :parishId', { parishId });
    }

    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  async getPostWithRelations(postId: string): Promise<PostEntity | null> {
    return this.findOne({
      where: { id: postId },
      relations: ['author', 'parish'],
    });
  }
}
