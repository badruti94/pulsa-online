import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoryController } from '../category.controller';
import { CategoryUseCase } from 'src/Aplications/use_case/category.usecase';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { Category } from 'src/Domains/entities/category.entity';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';

type Handler = (...args: never[]) => unknown;
const proto = CategoryController.prototype as unknown as Record<
  string,
  Handler
>;
const reflector = new Reflector();

describe('CategoryController', () => {
  const mockCategoryUseCase = {
    create: jest.fn(),
    get: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let controller: CategoryController;
  let usecase: typeof mockCategoryUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [
        {
          provide: CategoryUseCase,
          useValue: mockCategoryUseCase,
        },
      ],
    }).compile();

    controller = module.get<CategoryController>(CategoryController);
    usecase = module.get(CategoryUseCase);
  });

  const makeCategory = (data: Partial<Category>): Category =>
    Object.assign(new Category(), data);

  describe('POST /categories', () => {
    it('should create a category', async () => {
      // Arrange
      const categoryDto: CreateCategoryDto = {
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
        description: 'Pulsa prabayar',
      };
      const category = makeCategory({ id: 'cat-1', ...categoryDto });
      usecase.create.mockResolvedValue(category);

      // Action
      const result = await controller.createCategory(categoryDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'Kategori berhasil ditambahkan',
        data: category,
      });
      expect(usecase.create).toHaveBeenCalledWith(categoryDto);
    });

    it('should propagate a conflict error', async () => {
      // Arrange
      usecase.create.mockRejectedValue(new ConflictException('duplikat'));

      // Action & Assert
      await expect(
        controller.createCategory({ name: 'Pulsa', slug: 'pulsa' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('GET /categories', () => {
    it('should return the list of categories', async () => {
      // Arrange
      const categories = [makeCategory({ id: 'cat-1', name: 'Pulsa' })];
      usecase.get.mockResolvedValue(categories);

      // Action
      const result = await controller.getCategories();

      // Assert
      expect(result).toStrictEqual({
        message: 'Daftar kategori berhasil didapatkan',
        data: categories,
      });
    });

    it('should return an empty list when there are no categories', async () => {
      // Arrange
      usecase.get.mockResolvedValue([]);

      // Action
      const result = await controller.getCategories();

      // Assert
      expect(result.data).toEqual([]);
    });
  });

  describe('PUT /categories/:id', () => {
    it('should update a category', async () => {
      // Arrange
      const categoryDto: UpdateCategoryDto = { name: 'Pulsa Reguler Baru' };
      const category = makeCategory({ id: 'cat-1', ...categoryDto });
      usecase.update.mockResolvedValue(category);

      // Action
      const result = await controller.updateCategory('cat-1', categoryDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'Kategori berhasil diubah',
        data: category,
      });
      expect(usecase.update).toHaveBeenCalledWith('cat-1', categoryDto);
    });

    it('should propagate a not found error', async () => {
      // Arrange
      usecase.update.mockRejectedValue(
        new NotFoundException('category tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.updateCategory('missing', {}),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('DELETE /categories/:id', () => {
    it('should delete a category', async () => {
      // Arrange
      const category = makeCategory({ id: 'cat-1' });
      usecase.delete.mockResolvedValue(category);

      // Action
      const result = await controller.deleteCategory('cat-1');

      // Assert
      expect(result).toStrictEqual({
        message: 'Kategori berhasil dihapus',
        data: category,
      });
      expect(usecase.delete).toHaveBeenCalledWith('cat-1');
    });

    it('should propagate a not found error', async () => {
      // Arrange
      usecase.delete.mockRejectedValue(
        new NotFoundException('produk tidak ditemukan'),
      );

      // Action & Assert
      await expect(controller.deleteCategory('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('route metadata', () => {
    it('should require the admin role and guards on write routes', () => {
      // Arrange
      const writeRoutes = [
        'createCategory',
        'updateCategory',
        'deleteCategory',
      ];

      // Assert
      for (const name of writeRoutes) {
        expect(reflector.get<string[]>(Roles, proto[name])).toEqual(['admin']);
        expect(reflector.get<unknown[]>('__guards__', proto[name])).toContain(
          JwtAuthGuard,
        );
        expect(reflector.get<unknown[]>('__guards__', proto[name])).toContain(
          RolesGuard,
        );
      }
    });

    it('should leave the read route public', () => {
      // Assert
      expect(
        reflector.get<string[]>(Roles, proto.getCategories),
      ).toBeUndefined();
      expect(
        reflector.get<unknown[]>('__guards__', proto.getCategories),
      ).toBeUndefined();
    });
  });
});
