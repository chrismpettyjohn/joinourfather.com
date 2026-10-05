import type { HealthWire } from '@ourfather/types';

export class HealthWireDTO implements HealthWire {
  status!: string;
  timestamp!: string;
}
