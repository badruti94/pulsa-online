import {
  CreateOrderDto,
  HttpOkCreateOrderResponseDto,
  HttpOkOrderPaginationResponseDto,
  HttpOkOrderResponseDto,
  HttpOkStatusResponseDto,
} from '../order.dto';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';

describe('Order DTO', () => {
  describe('CreateOrderDto', () => {
    it('should create CreateOrderDto object correctly', () => {
      // Arrange
      const payload: object = {
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '089812314433',
        category_id: 'a2578022-d02c-45fe-804a-cc61209125b8',
      };

      // Action
      const dto = new CreateOrderDto();
      Object.assign(dto, payload);

      // Assert
      expect(dto.product).toEqual('Xl 25.000');
      expect(dto.product_code).toEqual('XLP25');
      expect(dto.phone_number).toEqual('089812314433');
      expect(dto.category_id).toEqual('a2578022-d02c-45fe-804a-cc61209125b8');
    });

    it('should not declare an amount field (price is server-side)', () => {
      // Arrange & Action
      const dto = new CreateOrderDto();

      // Assert
      expect(Object.keys(dto)).toEqual([
        'product',
        'product_code',
        'phone_number',
        'category_id',
      ]);
      expect('amount' in dto).toBe(false);
    });
  });

  describe('HttpOkCreateOrderResponseDto', () => {
    it('should carry orderId in data', () => {
      // Action
      const dto = new HttpOkCreateOrderResponseDto();
      dto.message = 'Order berhasil dibuat';
      dto.data = { orderId: '9ab659f3-12c0-41b0-bdfb-863102907d76' };

      // Assert
      expect(dto.message).toEqual('Order berhasil dibuat');
      expect(dto.data.orderId).toEqual('9ab659f3-12c0-41b0-bdfb-863102907d76');
    });
  });

  describe('HttpOkStatusResponseDto', () => {
    it('should carry payment and delivered status in data', () => {
      // Action
      const dto = new HttpOkStatusResponseDto();
      dto.message = 'Status berhasil didapatkan';
      dto.data = { paymentStatus: 'completed', deliveredStatus: 'success' };

      // Assert
      expect(dto.data.paymentStatus).toEqual('completed');
      expect(dto.data.deliveredStatus).toEqual('success');
    });
  });

  describe('HttpOkOrderPaginationResponseDto', () => {
    it('should carry a paginated list of orders', () => {
      // Arrange
      const items: OrdersResult[] = [
        {
          id: 'a2578022-d02c-45fe-804a-cc61209125b8',
          product: 'Xl 25.000',
          total_payment: 25223,
          payment_status: 'completed',
          delivered_status: 'success',
          created_at: '2026-09-04T10:18:05.722Z',
          category_name: 'Pulsa Reguler',
        },
      ];
      const data: PaginationResult<OrdersResult> = {
        items,
        meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
      };

      // Action
      const dto = new HttpOkOrderPaginationResponseDto();
      dto.message = 'Daftar order berhasil didapatkan';
      dto.data = data;

      // Assert
      expect(dto.data.items).toHaveLength(1);
      expect(dto.data.meta).toEqual({
        page: 1,
        limit: 10,
        totalItems: 1,
        totalPages: 1,
      });
    });

    it('should represent an empty page', () => {
      // Action
      const dto = new HttpOkOrderPaginationResponseDto();
      dto.message = 'Daftar order berhasil didapatkan';
      dto.data = {
        items: [],
        meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 },
      };

      // Assert
      expect(dto.data.items).toHaveLength(0);
      expect(dto.data.meta.totalItems).toEqual(0);
    });
  });

  describe('HttpOkOrderResponseDto', () => {
    it('should carry a single order detail', () => {
      // Arrange
      const data: OrderResult = {
        id: 'a2578022-d02c-45fe-804a-cc61209125b8',
        product: 'Xl 25.000',
        amount: 25223,
        phone_number: '089812314433',
        total_payment: 25223,
        payment_number: 'QR',
        expired_at: '2026-09-04 10:18:05.722+07',
        payment_status: 'completed',
        delivered_status: 'success',
        category_name: 'Pulsa',
      };

      // Action
      const dto = new HttpOkOrderResponseDto();
      dto.message = 'Data Order berhasil didapatkan';
      dto.data = data;

      // Assert
      expect(dto.data.id).toEqual(data.id);
      expect(dto.data.category_name).toEqual('Pulsa');
    });
  });
});
