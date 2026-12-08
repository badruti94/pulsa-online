import { ApiProperty } from '@nestjs/swagger';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';

export class HttpOkProductsResponseDto {
  @ApiProperty({ example: 'Daftar produk berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: [
      {
        code: 'T1',
        name: 'Three 1.000',
        price: 1530,
        status: 'empty',
      },
    ],
  })
  data: SupplierServicesResponse[];
}
