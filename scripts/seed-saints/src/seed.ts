import 'reflect-metadata';
import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DatabaseModule, SaintRepository } from '@ourfather/database';

@Module({
  imports: [DatabaseModule],
})
class SeedModule {}

async function bootstrap() {
  console.log('=== Starting Saints Seeding Script ===');
  const app = await NestFactory.createApplicationContext(SeedModule, { logger: ['error', 'warn'] });

  const saintRepository = app.get(SaintRepository);

  const saintsJsonPath = resolve(import.meta.dirname, '..', 'saints.json');
  const saintsFile = Bun.file(saintsJsonPath);

  if (!(await saintsFile.exists())) {
    console.error(`saints.json not found at ${saintsJsonPath}`);
    await app.close();
    process.exit(1);
  }

  console.log(`Reading saints list from: ${saintsJsonPath}`);

  const saintsData = await saintsFile.json();
  console.log(`Found ${saintsData.length} saints in JSON file. Seeding database...`);

  for (const data of saintsData) {
    let saint = await saintRepository.findOne({ where: { name: data.name } });
    if (!saint) {
      saint = saintRepository.create({
        name: data.name,
        feastDate: data.feastDate,
        patronage: data.patronage,
        biography: data.biography,
        prayer: data.prayer,
        avatar: data.avatar,
      });
      console.log(`[CREATE] ${data.name}`);
    } else {
      saint.feastDate = data.feastDate;
      saint.patronage = data.patronage;
      saint.biography = data.biography;
      saint.prayer = data.prayer;
      saint.avatar = data.avatar;
      console.log(`[UPDATE] ${data.name}`);
    }
    await saintRepository.save(saint);
  }

  console.log('=== Seeding completed successfully ===');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Fatal seeding error:', err);
  process.exit(1);
});
