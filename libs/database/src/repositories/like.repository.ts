import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { LikeEntity } from '../entities/like.entity';

@Injectable()
export class LikeRepository extends BaseRepository<LikeEntity> {
  constructor(dataSource: DataSource) {
    super(LikeEntity, dataSource);
  }

  async findByPostId(postId: string): Promise<LikeEntity[]> {
    return this.find({
      where: { postId },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }
}
