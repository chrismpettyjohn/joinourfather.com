import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { FeatureFlagsService } from './feature-flags.service';
import { FeatureFlagsWireDTO } from './feature-flags.dto';

@Controller('feature-flags')
export class FeatureFlagsController {
  constructor(private readonly featureFlagsService: FeatureFlagsService) {}

  @Get()
  getAll(@Req() request: Request): FeatureFlagsWireDTO {
    const flags = this.featureFlagsService.getAll(request);
    return { flags };
  }
}
