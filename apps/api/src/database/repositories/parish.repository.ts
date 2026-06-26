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

  async findAllPaginated(page = 1, pageSize = 20): Promise<{ data: ParishEntity[]; total: number }> {
    const [data, total] = await this.findAndCount({
      order: { name: 'ASC' } as any,
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { data, total };
  }
}
