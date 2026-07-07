import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { ParishEntity } from './entities/parish.entity';
import { PostEntity } from './entities/post.entity';
import { CommentEntity } from './entities/comment.entity';
import { LikeEntity } from './entities/like.entity';
import { DonationEntity } from './entities/donation.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'parish_haven',
  entities: [UserEntity, ParishEntity, PostEntity, CommentEntity, LikeEntity, DonationEntity],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  synchronize: false,
});
