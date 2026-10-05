import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { join, resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DatabaseModule, PrayerRepository } from '@ourfather/database';

@Module({
  imports: [DatabaseModule],
})
class SeedModule {}

interface ParsedPrayer {
  slug: string;
  name: string;
  subtitle: string;
  icon: string;
  category: string;
  duration: string;
  body: string;
  sortOrder: number;
  isPublished: boolean;
}

/**
 * Splits a `.md` file into its YAML-ish frontmatter block and Markdown body.
 * Only the flat `key: value` subset is supported, which is all these files use.
 */
function parsePrayerMarkdown(source: string, filename: string): ParsedPrayer {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`${filename}: missing frontmatter block`);
  }

  const [, frontmatter = '', body = ''] = match;
  const fields: Record<string, string> = {};

  for (const rawLine of frontmatter.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf(':');
    if (separator === -1) {
      throw new Error(`${filename}: malformed frontmatter line "${line}"`);
    }
    const key = line.slice(0, separator).trim();
    const value = line
      .slice(separator + 1)
      .trim()
      .replace(/^["'](.*)["']$/, '$1');
    fields[key] = value;
  }

  const { slug, name } = fields;

  if (!slug || !name) {
    throw new Error(
      `${filename}: frontmatter is missing required field "${slug ? 'name' : 'slug'}"`,
    );
  }

  return {
    slug,
    name,
    subtitle: fields.subtitle || '',
    icon: fields.icon || '🙏',
    category: fields.category || 'traditional',
    duration: fields.duration || '1 min',
    body: body.trim(),
    sortOrder: fields.sortOrder ? parseInt(fields.sortOrder, 10) : 0,
    isPublished: fields.isPublished ? fields.isPublished !== 'false' : true,
  };
}

async function bootstrap() {
  console.log('=== Starting Prayers Seeding Script ===');
  const app = await NestFactory.createApplicationContext(SeedModule, { logger: ['error', 'warn'] });

  const prayerRepository = app.get(PrayerRepository);

  const prayersDir = resolve(import.meta.dirname, '..', 'prayers');
  let files: string[] = [];

  try {
    files = [...new Bun.Glob('*.md').scanSync({ cwd: prayersDir, onlyFiles: true })].sort();
  } catch {
    // The scan throws on a missing directory; that and an empty one both mean
    // there is nothing to seed from.
  }

  if (files.length === 0) {
    console.error(`no prayer markdown found in ${prayersDir}`);
    await app.close();
    process.exit(1);
  }

  console.log(`Reading prayer markdown from: ${prayersDir}`);

  console.log(`Found ${files.length} markdown files. Seeding database...`);

  let created = 0;
  let updated = 0;

  for (const file of files) {
    const data = parsePrayerMarkdown(await Bun.file(join(prayersDir, file)).text(), file);

    const existing = await prayerRepository.findBySlug(data.slug);
    if (existing) {
      // Re-running the seed refreshes the shipped text but leaves the row's id intact.
      await prayerRepository.updateOne(existing.id, data);
      updated++;
      console.log(`  ~ updated ${data.slug}`);
    } else {
      await prayerRepository.createOne(data);
      created++;
      console.log(`  + created ${data.slug}`);
    }
  }

  console.log(`=== Done: ${created} created, ${updated} updated ===`);
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Prayer seeding failed:', err);
  process.exit(1);
});
