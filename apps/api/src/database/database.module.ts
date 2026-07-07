import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { ParishEntity } from './entities/parish.entity';
import { PostEntity } from './entities/post.entity';
import { CommentEntity } from './entities/comment.entity';
import { LikeEntity } from './entities/like.entity';
import { DonationEntity } from './entities/donation.entity';
import { UserRepository } from './repositories/user.repository';
import { ParishRepository } from './repositories/parish.repository';
import { PostRepository } from './repositories/post.repository';
import { CommentRepository } from './repositories/comment.repository';
import { LikeRepository } from './repositories/like.repository';
import { DonationRepository } from './repositories/donation.repository';

const entities = [UserEntity, ParishEntity, PostEntity, CommentEntity, LikeEntity, DonationEntity];
const repositories = [
  UserRepository,
  ParishRepository,
  PostRepository,
  CommentRepository,
  LikeRepository,
  DonationRepository,
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: process.env.NODE_ENV === 'test' ? 'sqlite' : 'postgres',
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT || '5432', 10),
        username: process.env.DATABASE_USER || 'root',
        password: process.env.DATABASE_PASSWORD || 'password',
        database: process.env.NODE_ENV === 'test' ? ':memory:' : (process.env.DATABASE_NAME || 'parish_haven'),
        entities,
        synchronize: process.env.NODE_ENV === 'test' || process.env.NODE_ENV !== 'production',
        logging: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      }),
    }),
    TypeOrmModule.forFeature(entities),
  ],
  providers: [...repositories],
  exports: [TypeOrmModule, ...repositories],
})
export class DatabaseModule {}


