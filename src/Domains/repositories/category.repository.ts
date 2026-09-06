import { Category } from '../entities/category.entity';

export abstract class AbstractCategoryRepository {
  abstract create(category: Category): Promise<Category>;
  abstract get(): Promise<Category[]>;
  abstract getById(id: string): Promise<Category>;
  abstract update(id: string, category: Category): Promise<Category | null>;
  abstract delete(id: string): Promise<Category | null>;
}
