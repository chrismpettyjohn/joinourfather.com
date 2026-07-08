import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ValueTransformer } from 'typeorm';

const tagsTransformer: ValueTransformer = {
  to: (value: string[] | null) => {
    if (!value) return null;
    return JSON.stringify(value);
  },
  from: (value: any) => {
    if (!value) return [];
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value.replace(/[{}]/g, '').split(',').filter(Boolean);
      }
    }
    return value;
  }
};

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

  @Column({
    type: 'text',
    array: process.env.NODE_ENV !== 'test',
    default: process.env.NODE_ENV === 'test' ? '[]' : '{}',
    transformer: process.env.NODE_ENV === 'test' ? tagsTransformer : undefined,
  })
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
