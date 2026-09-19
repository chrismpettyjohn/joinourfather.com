import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';

import { BaseRepository } from './base.repository';
import { DonationEntity } from '../entities/donation.entity';

@Injectable()
export class DonationRepository extends BaseRepository<DonationEntity> {
  constructor(dataSource: DataSource) {
    super(DonationEntity, dataSource);
  }
}
