import { Controller, Get } from '@nestjs/common';

import { HealthWireDTO } from './health.dto';

@Controller('health')
export class HealthController {
  @Get('status')
  check(): HealthWireDTO {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
