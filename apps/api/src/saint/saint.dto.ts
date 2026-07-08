import { SaintWire } from '@parishhaven/types';
import { SaintEntity } from '../database/entities/saint.entity';

export class SaintWireDTO implements SaintWire {
  id!: string;
  name!: string;
  feastDate!: string;
  patronage!: string[];
  biography!: string;
  prayer!: string;
  avatar!: string;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(entity: SaintEntity): SaintWireDTO {
    return {
      id: entity.id,
      name: entity.name,
      feastDate: entity.feastDate,
      patronage: entity.patronage || [],
      biography: entity.biography || '',
      prayer: entity.prayer || '',
      avatar: entity.avatar || '🕯️',
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
