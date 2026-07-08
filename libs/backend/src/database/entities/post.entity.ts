import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { ParishEntity } from './parish.entity';
import { LikeEntity } from './like.entity';
import { CommentEntity } from './comment.entity';

@Entity('posts')
export class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'author_id' })
  authorId!: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'author_id' })
  author!: UserEntity;

  @Column({ name: 'parish_id' })
  parishId!: string;

  @ManyToOne(() => ParishEntity)
  @JoinColumn({ name: 'parish_id' })
  parish!: ParishEntity;

  @Column({ type: 'text' })
  text!: string;

  @Column({ default: false })
  hasPhotos!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => LikeEntity, (like) => like.post)
  likes!: LikeEntity[];

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments!: CommentEntity[];
}

