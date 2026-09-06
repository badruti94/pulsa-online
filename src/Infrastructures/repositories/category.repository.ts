import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import { CategoryTypeOrmEntity } from '../entities/category.entity';
import { Repository } from 'typeorm';
import { Category } from 'src/Domains/entities/category.entity';
import { entityToDomainArray } from 'src/Commons/helpers/repository.helper';

@Injectable()
export class CategoryRepository extends AbstractCategoryRepository {
  constructor(
    @InjectRepository(CategoryTypeOrmEntity)
    private readonly categoryModel: Repository<CategoryTypeOrmEntity>,
  ) {
    super();
  }

  async create(category: Category): Promise<Category> {
    const categoryEntity = new CategoryTypeOrmEntity();
    Object.assign(categoryEntity, category);

    const saved = await this.categoryModel.save(categoryEntity);
    return Object.assign(new Category(), saved);
  }

  async get(): Promise<Category[]> {
    const categories = await this.categoryModel.find();
    return entityToDomainArray<Category, CategoryTypeOrmEntity>(
      categories,
      Category,
    );
  }

  async getById(id: string): Promise<Category> {
    const categoryEntity = await this.categoryModel.findOneBy({ id });
    if (!categoryEntity) throw new NotFoundException('produk tidak ditemukan');

    return Object.assign(new Category(), categoryEntity);
  }

  async update(id: string, category: Category): Promise<Category | null> {
    const categoryEntity = new CategoryTypeOrmEntity();
    Object.assign(categoryEntity, category);

    const updated = await this.categoryModel.update(id, categoryEntity);
    if (!updated.affected)
      throw new NotFoundException('category tidak ditemukan');

    return await this.getById(id);
  }

  async delete(id: string): Promise<Category | null> {
    const categoryEntity = await this.getById(id);
    await this.categoryModel.delete({ id });

    return categoryEntity;
  }
}
