import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('donations')
export class DonationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'varchar', nullable: true })
  userId!: string | null;

  @Column({ name: 'parish_id', type: 'varchar' })
  parishId!: string;

  @Column({ type: 'integer' })
  amount!: number; // in cents

  @Column({ name: 'platform_fee', type: 'integer' })
  platformFee!: number; // in cents

  @Column({ name: 'stripe_session_id', type: 'varchar', nullable: true })
  stripeSessionId!: string | null;

  @Column({ type: 'varchar', default: 'pending' })
  status!: string; // pending, succeeded, failed

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
