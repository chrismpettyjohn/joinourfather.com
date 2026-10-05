import { Injectable } from '@nestjs/common';
import { UserEntity } from '@ourfather/database';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile } from 'passport-google-oauth20';

import { googleOAuth } from '../config/env';
import { AuthService } from './auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private authService: AuthService) {
    super({ ...googleOAuth, scope: ['email', 'profile'] });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: (err: Error | null, user: UserEntity | null) => void,
  ): Promise<void> {
    const { id, displayName, emails, photos } = profile;
    const email = emails?.[0]?.value;
    if (!email) {
      return done(new Error('No email found in Google profile'), null);
    }
    const avatarUrl = photos?.[0]?.value;
    try {
      const user = await this.authService.findOrCreateGoogleUser(id, email, displayName, avatarUrl);
      done(null, user);
    } catch (err) {
      done(err instanceof Error ? err : new Error(String(err)), null);
    }
  }
}
