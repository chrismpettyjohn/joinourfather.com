import type { UserWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk.js';

export class UserSDK extends BaseSDK {
  getMe() {
    return this.get<UserWire | null>('/user/me');
  }

  updateMe(data: { name?: string; avatar?: string; parishId?: string }) {
    return this.put<UserWire>('/user/me', data);
  }

  getUser(id: string) {
    return this.get<UserWire>(`/user/${id}`);
  }
}
