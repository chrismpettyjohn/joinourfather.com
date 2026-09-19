import type {
  PrayerWire,
  PaginatedWire,
  CreatePrayerInput,
  UpdatePrayerInput,
} from '@ourfather/types';

import { BaseSDK } from './base.sdk';

export class PrayerSDK extends BaseSDK {
  list(page = 1, pageSize = 50, includeUnpublished = false) {
    return this.get<PaginatedWire<PrayerWire>>(
      `/prayer${this.query({ page, pageSize, includeUnpublished: includeUnpublished || undefined })}`,
    );
  }

  getBySlug(slug: string) {
    return this.get<PrayerWire>(`/prayer/${slug}`);
  }

  // ===== Global admin only =====

  create(input: CreatePrayerInput) {
    return this.post<PrayerWire>('/prayer', input);
  }

  update(id: string, input: UpdatePrayerInput) {
    return this.patch<PrayerWire>(`/prayer/${id}`, input);
  }

  remove(id: string) {
    return this.delete<void>(`/prayer/${id}`);
  }
}
