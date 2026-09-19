import { Injectable } from '@nestjs/common';
import { UserEntity } from '@ourfather/database';
import { PassportSerializer } from '@nestjs/passport';

import { AuthService } from './auth.service';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private authService: AuthService) {
    super();
  }

  serializeUser(user: UserEntity, done: (err: Error | null, id: string) => void) {
    done(null, user.id);
  }

  async deserializeUser(id: string, done: (err: Error | null, user: UserEntity | null) => void) {
    try {
      const user = await this.authService.findById(id);
      done(null, user || null);
    } catch (err) {
      done(err as Error, null);
    }
  }
}
