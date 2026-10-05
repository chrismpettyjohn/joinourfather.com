import { describe, expect, it, mock, spyOn } from 'bun:test';
import { DataSource, type EntityTarget, type ObjectLiteral } from 'typeorm';

import { BaseRepository } from './base.repository';

interface TestEntity extends ObjectLiteral {
  id: string;
  name: string;
}

class TestRepository extends BaseRepository<TestEntity> {
  constructor(entity: EntityTarget<TestEntity>, dataSource: DataSource) {
    super(entity, dataSource);
  }
}

function makeRepository(): TestRepository {
  const entityManager = {
    connection: {},
    queryRunner: undefined,
    save: mock(() => undefined),
    update: mock(() => undefined),
    delete: mock(() => undefined),
  };

  const dataSource = { createEntityManager: mock(() => entityManager) };

  return new TestRepository({} as EntityTarget<TestEntity>, dataSource as unknown as DataSource);
}

describe('BaseRepository', () => {
  it('findById looks the row up by primary key', async () => {
    const repository = makeRepository();
    const entity: TestEntity = { id: '1', name: 'Test' };
    const findOne = spyOn(repository, 'findOne').mockResolvedValue(entity);

    expect(await repository.findById('1')).toEqual(entity);
    expect(findOne).toHaveBeenCalledWith({ where: { id: '1' } });
  });

  it('findAll delegates to find', async () => {
    const repository = makeRepository();
    const entities: TestEntity[] = [{ id: '1', name: 'Test' }];
    const find = spyOn(repository, 'find').mockResolvedValue(entities);

    expect(await repository.findAll()).toEqual(entities);
    expect(find).toHaveBeenCalled();
  });

  it('createOne creates then saves', async () => {
    const repository = makeRepository();
    const created: TestEntity = { id: '2', name: 'New' };
    const create = spyOn(repository, 'create').mockReturnValue(created);
    const save = spyOn(repository, 'save').mockResolvedValue(created);

    expect(await repository.createOne({ name: 'New' })).toEqual(created);
    expect(create).toHaveBeenCalledWith({ name: 'New' });
    expect(save).toHaveBeenCalledWith(created);
  });

  it('updateOne updates then re-reads the row', async () => {
    const repository = makeRepository();
    const updated: TestEntity = { id: '1', name: 'Updated' };
    const update = spyOn(repository, 'update').mockResolvedValue({} as never);
    const findById = spyOn(repository, 'findById').mockResolvedValue(updated);

    expect(await repository.updateOne('1', { name: 'Updated' })).toEqual(updated);
    expect(update).toHaveBeenCalledWith('1', { name: 'Updated' });
    expect(findById).toHaveBeenCalledWith('1');
  });

  it('deleteOne delegates to delete', async () => {
    const repository = makeRepository();
    const remove = spyOn(repository, 'delete').mockResolvedValue({} as never);

    await repository.deleteOne('1');

    expect(remove).toHaveBeenCalledWith('1');
  });
});
