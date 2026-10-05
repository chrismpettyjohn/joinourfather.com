import type { AuthRegisterInput, AuthWire, MessageResponseWire } from '@ourfather/types';

import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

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

import { UserEntity } from '@ourfather/database';

export class AuthWireDTO implements AuthWire {
  user!: {
    id: string;
    email: string;
    name: string;
    avatar: string | null;
    parishId: string | null;
    isSuperAdmin: boolean;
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
            isSuperAdmin: !!user.isSuperAdmin,
          }
        : null,
    };
  }
}

export class MessageResponseWireDTO implements MessageResponseWire {
  message!: string;
}
