import { Module } from '@nestjs/common';

import { ParishController } from './parish.controller';

@Module({
  controllers: [ParishController],
})
export class ParishModule {}
