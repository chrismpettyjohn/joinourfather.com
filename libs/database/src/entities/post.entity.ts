import type { Relation } from 'typeorm';

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

import { UserEntity } from './user.entity';
import { LikeEntity } from './like.entity';
import { ParishEntity } from './parish.entity';
import { CommentEntity } from './comment.entity';

@Entity('posts')
export class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'author_id' })
  authorId!: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'author_id' })
  author!: Relation<UserEntity>;

  @Column({ name: 'parish_id' })
  parishId!: string;

  @ManyToOne(() => ParishEntity)
  @JoinColumn({ name: 'parish_id' })
  parish!: Relation<ParishEntity>;

  @Column({ type: 'text' })
  text!: string;

  @Column({ default: false })
  hasPhotos!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => LikeEntity, (like) => like.post)
  likes!: Relation<LikeEntity>[];

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments!: Relation<CommentEntity>[];

  // Not columns. `PostRepository.getFeed` fills these with
  // loadRelationCountAndMap, so they are present on a feed row and absent on a
  // plain find(). Declared here so reading them does not need a cast.
  likeCount?: number;

  commentCount?: number;
}
