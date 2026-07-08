import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { CheckInEntity } from '../entities/check-in.entity';

@Injectable()
export class CheckInRepository extends BaseRepository<CheckInEntity> {
  constructor(dataSource: DataSource) {
    super(CheckInEntity, dataSource);
  }

  async findForUser(userId: string): Promise<CheckInEntity[]> {
    return this.find({
      where: { userId },
      relations: ['parish'],
      order: { visitedAt: 'DESC' } as any,
    });
  }
}
