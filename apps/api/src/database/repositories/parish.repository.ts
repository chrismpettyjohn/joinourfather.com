import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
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

  async findAllPaginated(page = 1, pageSize = 20, tags?: string[]): Promise<{ data: ParishEntity[]; total: number }> {
    const queryBuilder = this.createQueryBuilder('parish');

    if (tags && tags.length > 0) {
      if (process.env.NODE_ENV === 'test') {
        tags.forEach((tag, index) => {
          if (index === 0) {
            queryBuilder.where('parish.tags LIKE :tag_' + index, { ['tag_' + index]: `%${tag}%` });
          } else {
            queryBuilder.orWhere('parish.tags LIKE :tag_' + index, { ['tag_' + index]: `%${tag}%` });
          }
        });
      } else {
        queryBuilder.where('parish.tags && :tagsArray', { tagsArray: tags });
      }
    }

    const total = await queryBuilder.getCount();
    const data = await queryBuilder
      .orderBy('parish.name', 'ASC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getMany();

    return { data, total };
  }
}
