import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load env files from root or apps/api/.env depending on cwd
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'apps/api/.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../apps/api/.env') });
import { NestFactory } from '@nestjs/core';
import { DatabaseModule, SaintRepository } from '@parishhaven/backend';
import { Module } from '@nestjs/common';
import * as fs from 'fs';

@Module({
  imports: [DatabaseModule],
})
class SeedModule {}

async function bootstrap() {
  console.log('=== Starting Saints Seeding Script ===');
  const app = await NestFactory.createApplicationContext(SeedModule, { logger: ['error', 'warn'] });

  const saintRepository = app.get(SaintRepository);

  const pathsToTry = [
    path.resolve(process.cwd(), 'saints.json'),
    path.resolve(process.cwd(), 'scripts/seed-saints/saints.json'),
    path.resolve(__dirname, '../saints.json'),
    path.resolve(__dirname, '../../../../saints.json'),
  ];
  let saintsJsonPath = '';
  for (const p of pathsToTry) {
    if (fs.existsSync(p)) {
      saintsJsonPath = p;
      break;
    }
  }

  if (!saintsJsonPath) {
    console.error('saints.json not found in any of the searched paths:');
    pathsToTry.forEach(p => console.error(` - ${p}`));
    await app.close();
    process.exit(1);
  }

  console.log(`Reading saints list from: ${saintsJsonPath}`);

  const saintsData = JSON.parse(fs.readFileSync(saintsJsonPath, 'utf8'));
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
