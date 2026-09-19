import type { ParishWire, PaginatedWire } from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class ParishSDK extends BaseSDK {
  list(page = 1, pageSize = 20, tags?: string[]) {
    return this.get<PaginatedWire<ParishWire>>(`/parish${this.query({ page, pageSize, tags })}`);
  }

  getById(id: string) {
    return this.get<ParishWire>(`/parish/${id}`);
  }

  getBySlug(slug: string) {
    return this.get<ParishWire>(`/parish/slug/${slug}`);
  }
}
