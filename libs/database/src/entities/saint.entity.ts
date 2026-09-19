import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('saints')
export class SaintEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  /** MM-DD, e.g. "06-12" - the saint of the day is looked up by this. */
  @Index('IDX_saints_feast_date')
  @Column()
  feastDate!: string;

  @Column({ type: 'simple-array', default: '' })
  patronage!: string[];

  @Column({ type: 'text', default: '' })
  biography!: string;

  @Column({ type: 'text', default: '' })
  prayer!: string;

  @Column({ default: '🕯️' })
  avatar!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
