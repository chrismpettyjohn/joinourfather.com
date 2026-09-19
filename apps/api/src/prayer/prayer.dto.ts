import { PrayerEntity } from '@ourfather/database';
import { CreatePrayerInput, UpdatePrayerInput, PrayerWire } from '@ourfather/types';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from 'class-validator';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MESSAGE = 'slug must be lowercase alphanumeric words separated by single hyphens';

export class CreatePrayerInputDTO implements CreatePrayerInput {
  @IsString()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsString()
  @IsNotEmpty()
  body!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class UpdatePrayerInputDTO implements UpdatePrayerInput {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN, { message: SLUG_MESSAGE })
  slug?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  body?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class PrayerWireDTO implements PrayerWire {
  id!: string;
  slug!: string;
  name!: string;
  subtitle!: string;
  icon!: string;
  category!: string;
  duration!: string;
  body!: string;
  sortOrder!: number;
  isPublished!: boolean;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(entity: PrayerEntity): PrayerWireDTO {
    return {
      id: entity.id,
      slug: entity.slug,
      name: entity.name,
      subtitle: entity.subtitle || '',
      icon: entity.icon || '🙏',
      category: entity.category || 'traditional',
      duration: entity.duration || '',
      body: entity.body || '',
      sortOrder: entity.sortOrder ?? 0,
      isPublished: !!entity.isPublished,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
