import { Injectable } from '@nestjs/common';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';
import { Category } from 'src/Domains/entities/category.entity';

@Injectable()
export class CategoryUseCase {
  constructor(
    private readonly categoryRepository: AbstractCategoryRepository,
  ) {}

  async create(categoryDto: CreateCategoryDto): Promise<Category> {
    const category = new Category();
    Object.assign(category, categoryDto);

    return await this.categoryRepository.create(category);
  }

  async get(): Promise<Category[]> {
    return await this.categoryRepository.get();
  }

  async update(
    id: string,
    categoryDto: UpdateCategoryDto,
  ): Promise<Category | null> {
    const category = new Category();
    Object.assign(category, categoryDto);

    return await this.categoryRepository.update(id, category);
  }

  async delete(id: string): Promise<Category | null> {
    return await this.categoryRepository.delete(id);
  }
}
