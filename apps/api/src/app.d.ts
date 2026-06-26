import { Request } from 'express';
import { UserEntity } from './database/entities/user.entity';

export interface RequestWithUser extends Request {
  user?: UserEntity;
  session: any;
}

export interface AuthenticatedRequest extends Request {
  user: UserEntity;
  session: any;
}
