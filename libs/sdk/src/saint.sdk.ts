import type { SaintWire, PaginatedWire } from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class SaintSDK extends BaseSDK {
  getToday() {
    return this.get<SaintWire>('/saint/today');
  }

  getById(id: string) {
    return this.get<SaintWire>(`/saint/${id}`);
  }

  list(page = 1, pageSize = 20) {
    return this.get<PaginatedWire<SaintWire>>(`/saint${this.query({ page, pageSize })}`);
  }
}
