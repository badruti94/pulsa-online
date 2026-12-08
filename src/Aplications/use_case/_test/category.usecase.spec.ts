import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CategoryUseCase } from '../category.usecase';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { Category } from 'src/Domains/entities/category.entity';

describe('CategoryUseCase', () => {
  const mockCategoryRepository = {
    create: jest.fn(),
    get: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let usecase: CategoryUseCase;
  let repository: typeof mockCategoryRepository;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryUseCase,
        {
          provide: AbstractCategoryRepository,
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    usecase = module.get<CategoryUseCase>(CategoryUseCase);
    repository = module.get(AbstractCategoryRepository);
  });

  const makeCategory = (data: Partial<Category>): Category =>
    Object.assign(new Category(), data);

  describe('create', () => {
    it('should create a category from the dto', async () => {
      // Arrange
      const dto: CreateCategoryDto = {
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
        description: 'Pulsa prabayar',
      };
      const category = makeCategory({ id: 'cat-1', ...dto });
      repository.create.mockResolvedValue(category);

      // Action
      const result = await usecase.create(dto);

      // Assert
      expect(result).toBe(category);
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Pulsa Reguler',
          slug: 'pulsa-reguler',
          description: 'Pulsa prabayar',
        }),
      );
      const mockCalls = repository.create.mock.calls[0] as [Category];
      expect(mockCalls[0]).toBeInstanceOf(Category);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      const dto: CreateCategoryDto = {
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
      };
      repository.create.mockRejectedValue(new Error('db down'));

      // Action & Assert
      await expect(usecase.create(dto)).rejects.toThrow('db down');
    });
  });

  describe('get', () => {
    it('should return the list of categories', async () => {
      // Arrange
      const categories = [
        makeCategory({ id: 'cat-1', name: 'Pulsa', slug: 'pulsa' }),
      ];
      repository.get.mockResolvedValue(categories);

      // Action
      const result = await usecase.get();

      // Assert
      expect(result).toBe(categories);
    });

    it('should return an empty list when there are no categories', async () => {
      // Arrange
      repository.get.mockResolvedValue([]);

      // Action
      const result = await usecase.get();

      // Assert
      expect(result).toEqual([]);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      repository.get.mockRejectedValue(new Error('db down'));

      // Action & Assert
      await expect(usecase.get()).rejects.toThrow('db down');
    });
  });

  describe('update', () => {
    it('should update the category', async () => {
      // Arrange
      const dto: UpdateCategoryDto = { name: 'Pulsa Reguler Baru' };
      const updated = makeCategory({ id: 'cat-1', ...dto });
      repository.update.mockResolvedValue(updated);

      // Action
      const result = await usecase.update('cat-1', dto);

      // Assert
      expect(result).toBe(updated);
      expect(repository.update).toHaveBeenCalledWith(
        'cat-1',
        expect.objectContaining({ name: 'Pulsa Reguler Baru' }),
      );
    });

    it('should propagate NotFoundException when the category does not exist', async () => {
      // Arrange
      repository.update.mockRejectedValue(
        new NotFoundException('category tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.update('missing', {})).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('should delete the category', async () => {
      // Arrange
      const category = makeCategory({ id: 'cat-1' });
      repository.delete.mockResolvedValue(category);

      // Action
      const result = await usecase.delete('cat-1');

      // Assert
      expect(result).toBe(category);
      expect(repository.delete).toHaveBeenCalledWith('cat-1');
    });

    it('should return null when the repository deleted nothing', async () => {
      // Arrange
      repository.delete.mockResolvedValue(null);

      // Action
      const result = await usecase.delete('missing');

      // Assert
      expect(result).toBeNull();
    });

    it('should propagate repository errors', async () => {
      // Arrange
      repository.delete.mockRejectedValue(
        new NotFoundException('produk tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.delete('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
