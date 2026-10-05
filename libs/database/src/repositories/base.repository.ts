import type {
  DeepPartial,
  EntityTarget,
  ObjectLiteral,
  FindOptionsWhere,
  QueryDeepPartialEntity,
} from 'typeorm';

import { Repository, DataSource } from 'typeorm';

/**
 * The shared CRUD surface every repository inherits.
 *
 * The two casts below are the only ones here, and they are the unavoidable kind:
 * TypeORM cannot prove that a generic `T extends ObjectLiteral` has an `id`, nor
 * that a `DeepPartial<T>` is a valid update payload. They used to be
 * `as unknown as any`, which threw away the entity type as well.
 */
export abstract class BaseRepository<T extends ObjectLiteral> extends Repository<T> {
  constructor(entity: EntityTarget<T>, dataSource: DataSource) {
    super(entity, dataSource.createEntityManager());
  }

  async findById(id: string | number): Promise<T | null> {
    return this.findOne({ where: { id } as unknown as FindOptionsWhere<T> });
  }

  async findAll(): Promise<T[]> {
    return this.find();
  }

  async createOne(data: DeepPartial<T>): Promise<T> {
    const entity = this.create(data);
    return this.save(entity);
  }

  async updateOne(id: string | number, data: DeepPartial<T>): Promise<T | null> {
    await this.update(id, data as QueryDeepPartialEntity<T>);
    return this.findById(id);
  }

  async deleteOne(id: string | number): Promise<void> {
    await this.delete(id);
  }
}
