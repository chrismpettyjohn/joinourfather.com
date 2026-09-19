import type { Request } from 'express';

import { Controller, Get, Req } from '@nestjs/common';

import { FeatureFlagsWireDTO } from './feature-flags.dto';
import { FeatureFlagsService } from './feature-flags.service';

@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) {}

  @Get()
  getAll(@Req() request: Request): FeatureFlagsWireDTO {
    const flags = this.featureFlagsService.getAll(request);
    return { flags };
  }
}
