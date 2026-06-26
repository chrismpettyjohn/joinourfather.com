import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { ParishModule } from './parish/parish.module';
import { UserModule } from './user/user.module';
import { PostModule } from './post/post.module';

@Module({
  imports: [
    HealthModule,
    DatabaseModule,
    AuthModule,
    ParishModule,
    UserModule,
    PostModule,
  ],
})
export class AppModule {}
