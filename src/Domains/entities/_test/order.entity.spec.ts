import { Order } from '../order.entity';

describe('Order', () => {
  it('should create Order object correctly', () => {
    // Arrange
    const payload: object = {
      id: '9ab659f3-12c0-41b0-bdfb-863102907d76',
      product: 'Xl 25.000',
      product_code: 'XLP25',
      amount: 25223,
      phone_number: '089812314433',
      total_payment: 25223,
      payment_number: 'QR',
      expired_at: '2026-09-04 10:18:05.722+07',
      payment_status: 'completed',
      delivered_status: 'success',
      delivered_attempts: 1,
      user_id: 'user-1',
      category_id: 'a2578022-d02c-45fe-804a-cc61209125b8',
      supplier_trx_id: 'trx-1',
      created_at: '2026-09-04T10:18:05.722Z',
    };

    // Action
    const order = new Order();
    Object.assign(order, payload);

    // Assert
    expect(order.id).toEqual('9ab659f3-12c0-41b0-bdfb-863102907d76');
    expect(order.product).toEqual('Xl 25.000');
    expect(order.product_code).toEqual('XLP25');
    expect(order.amount).toEqual(25223);
    expect(order.phone_number).toEqual('089812314433');
    expect(order.total_payment).toEqual(25223);
    expect(order.payment_number).toEqual('QR');
    expect(order.expired_at).toEqual('2026-09-04 10:18:05.722+07');
    expect(order.payment_status).toEqual('completed');
    expect(order.delivered_status).toEqual('success');
    expect(order.delivered_attempts).toEqual(1);
    expect(order.user_id).toEqual('user-1');
    expect(order.category_id).toEqual('a2578022-d02c-45fe-804a-cc61209125b8');
    expect(order.supplier_trx_id).toEqual('trx-1');
    expect(order.created_at).toEqual('2026-09-04T10:18:05.722Z');
  });

  it('should declare every field as its own property (useDefineForClassFields)', () => {
    // Arrange & Action
    const order = new Order();

    // Assert
    expect(Object.keys(order)).toEqual([
      'id',
      'product',
      'product_code',
      'amount',
      'phone_number',
      'total_payment',
      'payment_number',
      'expired_at',
      'payment_status',
      'delivered_status',
      'delivered_attempts',
      'user_id',
      'category_id',
      'supplier_trx_id',
      'created_at',
    ]);
    expect(order.id).toBeUndefined();
    expect(order.delivered_status).toBeUndefined();
  });

  it('should allow nullable fields to be set to null', () => {
    // Arrange & Action
    const order = new Order();
    Object.assign(order, {
      total_payment: null,
      payment_number: null,
      expired_at: null,
      payment_status: null,
      delivered_status: null,
      delivered_attempts: null,
      supplier_trx_id: null,
    });

    // Assert
    expect(order.total_payment).toBeNull();
    expect(order.payment_number).toBeNull();
    expect(order.expired_at).toBeNull();
    expect(order.payment_status).toBeNull();
    expect(order.delivered_status).toBeNull();
    expect(order.delivered_attempts).toBeNull();
    expect(order.supplier_trx_id).toBeNull();
  });
});
