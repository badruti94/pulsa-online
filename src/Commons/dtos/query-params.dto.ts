import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrderQueryParams {
  @ApiProperty({ description: 'Nomor Halaman', example: 1 })
  page: number;

  @ApiProperty({ description: 'Jumlah data per halaman', example: 10 })
  limit: number;

  @ApiPropertyOptional({
    description: 'Filter berdasarkan nama produk',
    type: 'string',
  })
  product_name: string;

  @ApiPropertyOptional({
    description: 'Filter berdasarkan kategori produk',
    type: 'string',
  })
  category_name: string;

  @ApiPropertyOptional({
    description: 'Filter berdasarkan status pengiriman',
    type: 'string',
    enum: ['unsent', 'waiting', 'success'],
  })
  delivered_status: string;
}
