import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('parishes')
export class ParishEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  slug!: string;

  @Column({ type: 'varchar', nullable: true })
  distance!: string | null;

  @Column({ default: 'Following' })
  label!: string;

  @Column({ default: 'var(--primary), var(--accent-gold)' })
  gradient!: string;

  @Column({ default: '⛪' })
  avatar!: string;

  @Column({ default: '' })
  founded!: string;

  @Column({ default: '0' })
  followers!: string;

  @Column({ default: '0' })
  served!: string;

  @Column({ type: 'text', default: '' })
  about!: string;

  @Column({ type: 'text', array: true, default: '{}' })
  tags!: string[];

  @Column({ type: 'double precision', nullable: true })
  latitude!: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude!: number | null;

  @Column({ type: 'varchar', nullable: true })
  address!: string | null;

  @Column({ name: 'stripe_account_id', type: 'varchar', nullable: true })
  stripeAccountId!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
