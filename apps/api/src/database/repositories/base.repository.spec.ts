import { BaseRepository } from './base.repository';
import { DataSource, EntityTarget, ObjectLiteral } from 'typeorm';

// Define a dummy entity for testing
interface TestEntity extends ObjectLiteral {
  id: string;
  name: string;
}

// Define a concrete implementation of the abstract class
class TestRepository extends BaseRepository<TestEntity> {
  constructor(entity: EntityTarget<TestEntity>, dataSource: DataSource) {
    super(entity, dataSource);
  }
}

describe('BaseRepository', () => {
  let repository: TestRepository;
  let mockEntityManager: any;
  let mockDataSource: any;

  beforeEach(() => {
    // Mock the entity manager that TypeORM Repository uses
    mockEntityManager = {
      connection: {},
      queryRunner: undefined,
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    // Mock DataSource
    mockDataSource = {
      createEntityManager: jest.fn().mockReturnValue(mockEntityManager),
    };

    // Instantiate our test repository
    repository = new TestRepository({} as any, mockDataSource as any);
  });

  describe('findById', () => {
    it('should call findOne with correct parameters', async () => {
      const mockEntity = { id: '1', name: 'Test' };
      const findOneSpy = jest.spyOn(repository, 'findOne').mockResolvedValue(mockEntity);

      const result = await repository.findById('1');

      expect(findOneSpy).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result).toEqual(mockEntity);
    });
  });

  describe('findAll', () => {
    it('should call find', async () => {
      const mockEntities = [{ id: '1', name: 'Test' }];
      const findSpy = jest.spyOn(repository, 'find').mockResolvedValue(mockEntities);

      const result = await repository.findAll();

      expect(findSpy).toHaveBeenCalled();
      expect(result).toEqual(mockEntities);
    });
  });

  describe('createOne', () => {
    it('should create and save entity', async () => {
      const input = { name: 'New' };
      const mockCreated = { id: '2', name: 'New' };

      const createSpy = jest.spyOn(repository, 'create').mockReturnValue(mockCreated as any);
      const saveSpy = jest.spyOn(repository, 'save').mockResolvedValue(mockCreated as any);

      const result = await repository.createOne(input);

      expect(createSpy).toHaveBeenCalledWith(input);
      expect(saveSpy).toHaveBeenCalledWith(mockCreated);
      expect(result).toEqual(mockCreated);
    });
  });

  describe('updateOne', () => {
    it('should call update and findById', async () => {
      const mockUpdated = { id: '1', name: 'Updated' };
      const updateSpy = jest.spyOn(repository, 'update').mockResolvedValue({} as any);
      const findByIdSpy = jest.spyOn(repository, 'findById').mockResolvedValue(mockUpdated);

      const result = await repository.updateOne('1', { name: 'Updated' });

      expect(updateSpy).toHaveBeenCalledWith('1', { name: 'Updated' });
      expect(findByIdSpy).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockUpdated);
    });
  });

  describe('deleteOne', () => {
    it('should call delete', async () => {
      const deleteSpy = jest.spyOn(repository, 'delete').mockResolvedValue({} as any);

      await repository.deleteOne('1');

      expect(deleteSpy).toHaveBeenCalledWith('1');
    });
  });
});
