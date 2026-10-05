import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ENTITIES, REPOSITORIES } from './entities.const';
import { DATABASE_CONFIG, type DatabaseConfig, DatabaseConfigModule } from './database.config';

@Global()
@Module({
  imports: [
    DatabaseConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [DatabaseConfigModule],
      inject: [DATABASE_CONFIG],
      useFactory: (config: DatabaseConfig) => ({
        type: 'postgres' as const,
        host: config.host,
        port: config.port,
        username: config.username,
        password: config.password,
        database: config.database,
        entities: [...ENTITIES],
        synchronize: config.synchronize,
        logging: config.logging ? ['query', 'error', 'warn'] : ['error'],
      }),
    }),
    TypeOrmModule.forFeature([...ENTITIES]),
  ],
  providers: [...REPOSITORIES],
  exports: [TypeOrmModule, ...REPOSITORIES],
})
export class DatabaseModule {}
