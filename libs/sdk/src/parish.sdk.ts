import type { ParishWire, PaginatedWire } from '@parishhaven/types';

import { BaseSDK } from './base.sdk';

export class ParishSDK extends BaseSDK {
  list(page = 1, pageSize = 20, tags?: string[]) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (tags && tags.length > 0) {
      params.append('tags', tags.join(','));
    }
    return this.get<PaginatedWire<ParishWire>>(`/parish?${params}`);
  }

  getById(id: string) {
    return this.get<ParishWire>(`/parish/${id}`);
  }

  getBySlug(slug: string) {
    return this.get<ParishWire>(`/parish/slug/${slug}`);
  }
}
