import type { LoginInput, RegisterInput, AuthWire, MessageResponseWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk.js';

export class AuthSDK extends BaseSDK {
  register(input: RegisterInput) {
    return this.post<AuthWire>('/auth/register', input);
  }

  login(input: LoginInput) {
    return this.post<AuthWire>('/auth/login', input);
  }

  me() {
    return this.get<AuthWire>('/auth/me');
  }

  logout() {
    return this.post<MessageResponseWire>('/auth/logout');
  }
}
