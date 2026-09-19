// Side-effect import: @types/express-session augments Express' Request with a
// typed `session`. Declaring `session: any` here, as this file used to, replaced
// that augmentation with something weaker.
import 'express-session';
import { Request } from 'express';
import { UserEntity } from '@ourfather/database';

export interface RequestWithUser extends Request {
  user?: UserEntity;
}

export interface AuthenticatedRequest extends Request {
  user: UserEntity;
}
