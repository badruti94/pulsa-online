import { Category } from '../category.entity';

describe('Category', () => {
  it('should create Category object correctly', () => {
    // Arrange
    const payload: object = {
      id: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f',
      name: 'Pulsa Reguler',
      slug: 'pulsa-reguler',
      description: 'Pulsa prabayar',
    };

    // Action
    const category = new Category();
    Object.assign(category, payload);

    // Assert
    expect(category.id).toEqual('e52b3b37-db80-4f43-af6d-3fe1e4b9193f');
    expect(category.name).toEqual('Pulsa Reguler');
    expect(category.slug).toEqual('pulsa-reguler');
    expect(category.description).toEqual('Pulsa prabayar');
  });

  it('should declare every field as its own property (useDefineForClassFields)', () => {
    // Arrange & Action
    const category = new Category();

    // Assert
    expect(Object.keys(category)).toEqual([
      'id',
      'name',
      'slug',
      'description',
    ]);
    expect(category.id).toBeUndefined();
  });

  it('should allow description to be null', () => {
    // Arrange & Action
    const category = new Category();
    Object.assign(category, {
      name: 'Pulsa',
      slug: 'pulsa',
      description: null,
    });

    // Assert
    expect(category.description).toBeNull();
  });
});
