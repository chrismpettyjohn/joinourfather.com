import request from 'supertest';
import { IsString } from 'class-validator';
import { describe, expect, it } from 'bun:test';
import { Body, Controller, Module, Post } from '@nestjs/common';

import { createTestApp } from './testing/create-test-app';

class ProbeInputDTO {
  @IsString()
  name!: string;
}

@Controller('probe')
class ProbeController {
  @Post()
  echo(@Body() body: ProbeInputDTO): { received: ProbeInputDTO } {
    return { received: body };
  }
}

@Module({ controllers: [ProbeController] })
class ProbeModule {}

// Pins the guarantees main.ts relies on, so a change to configureHttpApp that
// silently drops one of them fails here rather than in production.
describe('configureHttpApp', () => {
  it('mounts everything under the /api prefix', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    await request(harness.http).post('/api/probe').send({ name: 'ok' }).expect(201);
    await request(harness.http).post('/probe').send({ name: 'ok' }).expect(404);

    await harness.close();
  });

  it('installs the ValidationPipe', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    await request(harness.http).post('/api/probe').send({ name: 42 }).expect(400);

    await harness.close();
  });

  it('strips properties the DTO does not declare', async () => {
    const harness = await createTestApp({ imports: [ProbeModule] });

    const res = await request(harness.http)
      .post('/api/probe')
      .send({ name: 'ok', smuggled: 'value' })
      .expect(201);

    expect(res.body.received).toEqual({ name: 'ok' });

    await harness.close();
  });
});
