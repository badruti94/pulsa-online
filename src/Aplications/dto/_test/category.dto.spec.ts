import {
  CreateCategoryDto,
  HttpOkCategoriesResponseDto,
  HttpOkCategoryResponseDto,
  UpdateCategoryDto,
} from '../category.dto';
import { Category } from 'src/Domains/entities/category.entity';

describe('Category DTO', () => {
  describe('CreateCategoryDto', () => {
    it('should create CreateCategoryDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
        description: 'Pulsa prabayar',
      };

      // Action
      const dto = new CreateCategoryDto();
      Object.assign(dto, payload);

      // Assert
      expect(dto.name).toEqual('Pulsa Reguler');
      expect(dto.slug).toEqual('pulsa-reguler');
      expect(dto.description).toEqual('Pulsa prabayar');
    });

    it('should allow description to be omitted (undefined)', () => {
      // Arrange
      const payload: object = {
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
      };

      // Action
      const dto = new CreateCategoryDto();
      Object.assign(dto, payload);

      // Assert
      expect(dto.description).toBeUndefined();
      expect(Object.keys(dto)).toEqual(['name', 'slug', 'description']);
    });
  });

  describe('UpdateCategoryDto', () => {
    it('should create UpdateCategoryDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Pulsa Reguler Baru',
        slug: 'pulsa-reguler-baru',
        description: 'Deskripsi baru',
      };

      // Action
      const dto = new UpdateCategoryDto();
      Object.assign(dto, payload);

      // Assert
      expect(dto.name).toEqual('Pulsa Reguler Baru');
      expect(dto.slug).toEqual('pulsa-reguler-baru');
      expect(dto.description).toEqual('Deskripsi baru');
    });

    it('should allow all fields to be omitted (partial update)', () => {
      // Arrange & Action
      const dto = new UpdateCategoryDto();

      // Assert
      expect(dto.name).toBeUndefined();
      expect(dto.slug).toBeUndefined();
      expect(dto.description).toBeUndefined();
    });
  });

  describe('HttpOk wrappers', () => {
    it('should create HttpOkCategoryResponseDto object correctly', () => {
      // Arrange
      const category = new Category();
      Object.assign(category, {
        id: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f',
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
        description: 'Pulsa prabayar',
      });

      // Action
      const dto = new HttpOkCategoryResponseDto();
      dto.message = 'Kategori berhasil ditambahkan';
      dto.data = category;

      // Assert
      expect(dto.message).toEqual('Kategori berhasil ditambahkan');
      expect(dto.data).toBe(category);
      expect(Object.keys(dto)).toEqual(['message', 'data']);
    });

    it('should create HttpOkCategoriesResponseDto object correctly', () => {
      // Arrange
      const categories: Category[] = [
        Object.assign(new Category(), { name: 'Pulsa', slug: 'pulsa' }),
      ];

      // Action
      const dto = new HttpOkCategoriesResponseDto();
      dto.message = 'Daftar kategori berhasil didapatkan';
      dto.data = categories;

      // Assert
      expect(dto.message).toEqual('Daftar kategori berhasil didapatkan');
      expect(dto.data).toHaveLength(1);
    });
  });
});
