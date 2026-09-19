import { LikeEntity } from './entities/like.entity';
import { PostEntity } from './entities/post.entity';
import { UserEntity } from './entities/user.entity';
import { SaintEntity } from './entities/saint.entity';
import { ParishEntity } from './entities/parish.entity';
import { PrayerEntity } from './entities/prayer.entity';
import { CommentEntity } from './entities/comment.entity';
import { CheckInEntity } from './entities/check-in.entity';
import { DonationEntity } from './entities/donation.entity';
import { LikeRepository } from './repositories/like.repository';
import { PostRepository } from './repositories/post.repository';
import { UserRepository } from './repositories/user.repository';
import { SaintRepository } from './repositories/saint.repository';
import { ParishRepository } from './repositories/parish.repository';
import { PrayerRepository } from './repositories/prayer.repository';
import { CommentRepository } from './repositories/comment.repository';
import { CheckInRepository } from './repositories/check-in.repository';
import { DonationRepository } from './repositories/donation.repository';

/**
 * The schema, named once.
 *
 * `DatabaseModule` (the running app), `AppDataSource` (the migration CLI) and the
 * e2e harness all read this list. Kept as three separate literals it drifted: an
 * entity added to the module but not the data source is invisible to
 * `migration:generate`, so the table it needs never gets created.
 */
export const ENTITIES = [
  UserEntity,
  ParishEntity,
  PostEntity,
  CommentEntity,
  LikeEntity,
  DonationEntity,
  CheckInEntity,
  SaintEntity,
  PrayerEntity,
] as const;

export const REPOSITORIES = [
  UserRepository,
  ParishRepository,
  PostRepository,
  CommentRepository,
  LikeRepository,
  DonationRepository,
  CheckInRepository,
  SaintRepository,
  PrayerRepository,
] as const;
