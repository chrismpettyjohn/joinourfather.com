import type { ParishWire, PaginatedWire } from '@parishhaven/types';
import { BaseSDK } from './base.sdk.js';

export class ParishSDK extends BaseSDK {
  list(page = 1, pageSize = 20) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    return this.get<PaginatedWire<ParishWire>>(`/parish?${params}`);
  }

  getById(id: string) {
    return this.get<ParishWire>(`/parish/${id}`);
  }

  getBySlug(slug: string) {
    return this.get<ParishWire>(`/parish/slug/${slug}`);
  }
}
