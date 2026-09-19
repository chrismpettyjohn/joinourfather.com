import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('prayers')
export class PrayerEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  slug!: string;

  @Column()
  name!: string;

  @Column({ default: '' })
  subtitle!: string;

  @Column({ default: '🙏' })
  icon!: string;

  @Column({ default: 'traditional' })
  category!: string;

  @Column({ default: '1 min' })
  duration!: string;

  /** Prayer text authored as Markdown. */
  @Column({ type: 'text', default: '' })
  body!: string;

  @Index('IDX_prayers_sort_order')
  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_published', type: 'boolean', default: true })
  isPublished!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
