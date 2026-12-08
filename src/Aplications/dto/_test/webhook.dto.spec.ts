import {
  SupplierWebhookItem,
  WebhookPaymentDto,
  WebhookSupplierDto,
} from '../webhook.dto';

describe('Webhook DTO', () => {
  describe('WebhookPaymentDto', () => {
    it('should create WebhookPaymentDto object correctly', () => {
      // Arrange
      const payload: object = {
        amount: 25223,
        order_id: '9ab659f3-12c0-41b0-bdfb-863102907d76',
        project: 'pulsa-online',
        status: 'completed',
        payment_method: 'qris',
        completed_at: '2026-09-04 10:18:05.722+07',
      };

      // Action
      const dto = new WebhookPaymentDto();
      Object.assign(dto, payload);

      // Assert
      expect(dto.amount).toEqual(25223);
      expect(dto.order_id).toEqual('9ab659f3-12c0-41b0-bdfb-863102907d76');
      expect(dto.status).toEqual('completed');
    });
  });

  describe('WebhookSupplierDto', () => {
    it('should accept a single object as data', () => {
      // Arrange
      const item: SupplierWebhookItem = {
        trxid: 'trx-1',
        data: '081234567890',
        service: 'XLP25',
        status: 'success',
        note: 'ok',
        price: 25223,
      };

      // Action
      const dto = new WebhookSupplierDto();
      Object.assign(dto, {
        result: 'success',
        data: item,
        message: 'ok',
      } as object);

      // Assert
      expect(Array.isArray(dto.data)).toBe(false);
      expect((dto.data as SupplierWebhookItem).trxid).toEqual('trx-1');
    });

    it('should accept an array as data', () => {
      // Arrange
      const item: SupplierWebhookItem = {
        trxid: 'trx-2',
        data: '081234567890',
        service: 'XLP25',
        status: 'success',
        note: 'ok',
        price: 25223,
      };

      // Action
      const dto = new WebhookSupplierDto();
      Object.assign(dto, {
        result: 'success',
        data: [item],
        message: 'ok',
      } as object);

      // Assert
      expect(Array.isArray(dto.data)).toBe(true);
      expect((dto.data as SupplierWebhookItem[])[0].trxid).toEqual('trx-2');
    });
  });
});
