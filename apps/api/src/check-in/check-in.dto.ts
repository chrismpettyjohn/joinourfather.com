import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { CreateCheckInInput, CheckInWire } from '@parishhaven/types';
import { CheckInEntity } from '../database/entities/check-in.entity';

export class CreateCheckInInputDTO implements CreateCheckInInput {
  @IsString()
  @IsNotEmpty()
  parishId!: string;

  @IsString()
  @IsOptional()
  notes!: string;
}

export class CheckInWireDTO implements CheckInWire {
  id!: string;
  userId!: string;
  parishId!: string;
  notes!: string;
  visitedAt!: string;
  createdAt!: string;
  parishName?: string;
  parishGradient?: string;
  parishAvatar?: string;

  static fromEntity(entity: CheckInEntity): CheckInWireDTO {
    return {
      id: entity.id,
      userId: entity.userId,
      parishId: entity.parishId,
      notes: entity.notes,
      visitedAt: entity.visitedAt.toISOString(),
      createdAt: entity.createdAt.toISOString(),
      parishName: entity.parish?.name,
      parishGradient: entity.parish?.gradient,
      parishAvatar: entity.parish?.avatar,
    };
  }
}
