import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { AuthRegisterInput, AuthWire, UserWire, MessageResponseWire } from '@parishhaven/types';

export class AuthRegisterInputDTO implements AuthRegisterInput {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;
}

import { UserEntity } from '../database/entities/user.entity';

export class AuthWireDTO implements AuthWire {
  user!: {
    id: string;
    email: string;
    name: string;
    avatar: string | null;
    parishId: string | null;
  } | null;

  static fromEntity(user: UserEntity | null): AuthWireDTO {
    return {
      user: user
        ? {
            id: user.id,
            email: user.email,
            name: user.name,
            avatar: user.avatar,
            parishId: user.parishId,
          }
        : null,
    };
  }
}

export class MessageResponseWireDTO implements MessageResponseWire {
  message!: string;
}
