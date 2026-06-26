import { HealthWire } from '@parishhaven/types';

export class HealthWireDTO implements HealthWire {
  status!: string;
  timestamp!: string;
}
