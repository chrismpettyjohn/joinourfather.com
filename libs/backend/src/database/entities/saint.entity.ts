import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('saints')
export class SaintEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  feastDate!: string; // MM-DD format, e.g., "06-12"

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
