import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { ParishEntity } from '../entities/parish.entity';

@Injectable()
export class ParishRepository extends BaseRepository<ParishEntity> {
  constructor(dataSource: DataSource) {
    super(ParishEntity, dataSource);
  }

  async findBySlug(slug: string): Promise<ParishEntity | null> {
    return this.findOne({ where: { slug } });
  }

  async findAllPaginated(
    page = 1,
    pageSize = 20,
    tags?: string[],
  ): Promise<{ data: ParishEntity[]; total: number }> {
    const query = this.createQueryBuilder('parish');

    // `&&` is postgres array overlap: a parish matches if it carries any of the
    // requested tags.
    if (tags && tags.length > 0) {
      query.where('parish.tags && :tags', { tags });
    }

    const [data, total] = await query
      .orderBy('parish.name', 'ASC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { data, total };
  }
}
