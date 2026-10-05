import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { CommentEntity } from '../entities/comment.entity';

@Injectable()
export class CommentRepository extends BaseRepository<CommentEntity> {
  constructor(dataSource: DataSource) {
    super(CommentEntity, dataSource);
  }

  async findByPostId(postId: string): Promise<CommentEntity[]> {
    return this.find({
      where: { postId },
      relations: { user: true },
      order: { createdAt: 'ASC' },
    });
  }
}
