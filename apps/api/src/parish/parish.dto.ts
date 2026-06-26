import { ParishWire, PaginationWire, PaginatedWire } from '@parishhaven/types';
import { ParishEntity } from '../database/entities/parish.entity';

export class ParishWireDTO implements ParishWire {
  id!: string;
  name!: string;
  slug!: string;
  distance?: string;
  label!: string;
  gradient!: string;
  avatar!: string;
  founded!: string;
  followers!: string;
  served!: string;
  about!: string;
  tags!: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  createdAt!: string;

  static fromEntity(parish: ParishEntity): ParishWireDTO {
    return {
      id: parish.id,
      name: parish.name,
      slug: parish.slug,
      distance: parish.distance || undefined,
      label: parish.label,
      gradient: parish.gradient,
      avatar: parish.avatar,
      founded: parish.founded,
      followers: parish.followers,
      served: parish.served,
      about: parish.about,
      tags: parish.tags,
      latitude: parish.latitude ?? undefined,
      longitude: parish.longitude ?? undefined,
      address: parish.address ?? undefined,
      createdAt: parish.createdAt.toISOString(),
    };
  }
}
