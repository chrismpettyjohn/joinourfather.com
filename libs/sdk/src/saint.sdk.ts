import type { SaintWire, PaginatedWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk';

export class SaintSDK extends BaseSDK {
  getToday() {
    return this.get<SaintWire>('/saint/today');
  }

  getById(id: string) {
    return this.get<SaintWire>(`/saint/${id}`);
  }

  list(page = 1, pageSize = 20) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    return this.get<PaginatedWire<SaintWire>>(`/saint?${params}`);
  }
}
