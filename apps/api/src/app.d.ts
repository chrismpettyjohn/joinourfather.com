import { Request } from 'express';
import { UserEntity } from '@parishhaven/backend';

export interface RequestWithUser extends Request {
  user?: UserEntity;
  session: any;
}

export interface AuthenticatedRequest extends Request {
  user: UserEntity;
  session: any;
}
