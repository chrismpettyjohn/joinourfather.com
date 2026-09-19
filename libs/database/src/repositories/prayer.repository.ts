import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { PrayerEntity } from '../entities/prayer.entity';

@Injectable()
export class PrayerRepository extends BaseRepository<PrayerEntity> {
  constructor(dataSource: DataSource) {
    super(PrayerEntity, dataSource);
  }

  async findBySlug(slug: string): Promise<PrayerEntity | null> {
    return this.findOne({ where: { slug } });
  }

  async findAllPaginated(
    page: number,
    pageSize: number,
    includeUnpublished = false,
  ): Promise<[PrayerEntity[], number]> {
    return this.findAndCount({
      where: includeUnpublished ? {} : { isPublished: true },
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }
}
