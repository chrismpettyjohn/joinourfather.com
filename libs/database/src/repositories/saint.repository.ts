import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { SaintEntity } from '../entities/saint.entity';

@Injectable()
export class SaintRepository extends BaseRepository<SaintEntity> {
  constructor(dataSource: DataSource) {
    super(SaintEntity, dataSource);
  }

  async findToday(dateStr: string): Promise<SaintEntity | null> {
    return this.findOne({ where: { feastDate: dateStr } });
  }

  async findAllPaginated(page: number, pageSize: number): Promise<[SaintEntity[], number]> {
    return this.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { name: 'ASC' },
    });
  }
}
