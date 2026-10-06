import { Module } from '@nestjs/common';
import { DatabaseModule } from '@ourfather/database';
import { HealthModule } from '@ourfather/service-kit';

import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PostModule } from './post/post.module';
import { SaintModule } from './saint/saint.module';
import { ParishModule } from './parish/parish.module';
import { PrayerModule } from './prayer/prayer.module';
import { DonationModule } from './donation/donation.module';
import { FeatureFlagsModule } from './feature-flags/feature-flags.module';

@Module({
  imports: [
    HealthModule,
    DatabaseModule,
    AuthModule,
    ParishModule,
    UserModule,
    PostModule,
    DonationModule,
    FeatureFlagsModule,
    SaintModule,
    PrayerModule,
  ],
})
export class AppModule {}
