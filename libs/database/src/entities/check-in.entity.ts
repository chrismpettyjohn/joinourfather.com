import type { Relation } from 'typeorm';

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { UserEntity } from './user.entity';
import { ParishEntity } from './parish.entity';

@Entity('check_ins')
export class CheckInEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index('IDX_check_ins_user_id')
  @Column({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: Relation<UserEntity>;

  @Column({ name: 'parish_id' })
  parishId!: string;

  @ManyToOne(() => ParishEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parish_id' })
  parish!: Relation<ParishEntity>;

  @Column({ type: 'text', default: '' })
  notes!: string;

  @CreateDateColumn({ name: 'visited_at' })
  visitedAt!: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
