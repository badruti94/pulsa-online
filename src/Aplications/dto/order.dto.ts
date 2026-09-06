import { ApiProperty } from '@nestjs/swagger';
import type { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';

export class CreateOrderDto {
  @ApiProperty({ description: 'Nama Produk', example: 'Xl 25.000' })
  product: string;

  @ApiProperty({ description: 'Kode Produk', example: 'XLP25' })
  product_code: string;

  @ApiProperty({ description: 'Harga', example: 25223 })
  amount: number;

  @ApiProperty({
    description: 'No HP dari pemesan',
    example: '089812314433',
  })
  phone_number: string;

  @ApiProperty({
    description: 'Id dari kategori',
    example: 'a2578022-d02c-45fe-804a-cc61209125b8',
  })
  category_id: string;
}

export class HttpOkCreateOrderResponseDto {
  @ApiProperty({ example: 'Order berhasil dibuat' })
  message: string;

  @ApiProperty({
    example: {
      orderId: '9ab659f3-12c0-41b0-bdfb-863102907d76',
    },
  })
  data: {
    orderId: string;
  };
}

export class HttpOkStatusResponseDto {
  @ApiProperty({ example: 'Status berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      paymentStatus: 'completed',
      deliveredStatus: 'success',
    },
  })
  data: {
    paymentStatus: string;
    deliveredStatus: string;
  };
}

export class HttpOkOrderPaginationResponseDto {
  @ApiProperty({ example: 'Daftar order berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      items: [
        {
          id: 'a2578022-d02c-45fe-804a-cc61209125b8',
          product: 'Xl 25.000',
          total_payment: 25223,
          payment_status: 'completed',
          delivered_status: 'success',
          category_name: 'Pulsa Reguler',
        },
      ],
      meta: { page: 1, limit: 1, totalItems: 10, totalPages: 10 },
    },
  })
  data: PaginationResult<OrdersResult>;
}

export class HttpOkOrderResponseDto {
  @ApiProperty({ example: 'Mengambil detail pesanan berdasarkan ID' })
  message: string;

  @ApiProperty({
    example: {
      id: 'Daftar order berhasil didapatkan',
      product: 'Xl 25.000',
      amount: 25223,
      phone_number: '089812314433',
      total_payment: 25223,
      payment_number:
        'THIS.IS.JUST.AN.EXAMPLE.FOR.SANDBOX.00020101021226610016ID.CO.SHOPEE.WWW01189360091800216005230208216005230303UME51440014ID.CO.QRIS.WWW.11111',
      expired_at: '2026-09-04 10:18:05.722+07',
      payment_status: 'completed',
      delivered_status: 'success',
      category_name: 'Pulsa',
    },
  })
  data: OrderResult;
}
