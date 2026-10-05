import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
} from 'typeorm';

import { hashPassword, verifyPassword } from '../password';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ select: false, nullable: true, type: 'varchar' })
  password!: string | null;

  @Column({ name: 'google_id', type: 'varchar', nullable: true, unique: true })
  googleId!: string | null;

  @Column()
  name!: string;

  @Column({ type: 'varchar', nullable: true })
  avatar!: string | null;

  @Column({ type: 'varchar', name: 'parish_id', nullable: true })
  parishId!: string | null;

  @Column({ name: 'member_since', default: () => 'CURRENT_DATE' })
  memberSince!: string;

  @Column({ name: 'is_super_admin', type: 'boolean', default: false })
  isSuperAdmin!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @BeforeInsert()
  async hashPassword() {
    if (this.password) {
      this.password = await hashPassword(this.password);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    if (!this.password) return false;
    return verifyPassword(password, this.password);
  }
}
