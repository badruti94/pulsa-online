import { ApiProperty } from '@nestjs/swagger';
import { Category } from 'src/Domains/entities/category.entity';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Nama Kategori', example: 'Pulsa Reguler' })
  name: string;

  @ApiProperty({ description: 'Slug Kategori', example: 'pulsa-reguler' })
  slug: string;

  @ApiProperty({
    description: 'Deskripsi Kategori',
    example: 'Pulsa prabayar',
  })
  description?: string | undefined;
}

export class UpdateCategoryDto implements Partial<CreateCategoryDto> {
  @ApiProperty({ description: 'Nama Kategori', example: 'Pulsa Reguler' })
  name?: string | undefined;

  @ApiProperty({ description: 'Slug Kategori', example: 'pulsa-reguler' })
  slug?: string | undefined;

  @ApiProperty({
    description: 'Deskripsi Kategori',
    example: 'Pulsa prabayar',
  })
  description?: string | undefined;
}

export class HttpOkCategoryResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f',
      name: 'Pulsa Reguler',
      slug: 'pulsa-reguler',
      description: 'Pulsa prabayar',
    },
  })
  data: Category;
}

export class HttpOkCategoriesResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: [
      {
        id: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f',
        name: 'Pulsa Reguler',
        slug: 'pulsa-reguler',
        description: 'Pulsa prabayar',
      },
    ],
  })
  data: Category[];
}
