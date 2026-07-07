import { IsString, IsOptional } from 'class-validator';
import { UpdateUserInput, UserWire } from '@parishhaven/types';
import { UserEntity } from '../database/entities/user.entity';

export class UpdateUserInputDTO implements UpdateUserInput {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  avatar?: string;

  @IsString()
  @IsOptional()
  parishId?: string;
}

export class UserWireDTO implements UserWire {
  id!: string;
  email!: string;
  name!: string;
  avatar!: string | null;
  parishId!: string | null;
  memberSince!: string;
  isSuperAdmin!: boolean;
  posts!: number;
  prayers!: number;
  events!: number;
  createdAt!: string;

  static fromEntity(user: UserEntity, postCount = 0): UserWireDTO {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      parishId: user.parishId,
      memberSince: user.memberSince,
      isSuperAdmin: user.isSuperAdmin,
      posts: postCount,
      prayers: 0,
      events: 0,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
