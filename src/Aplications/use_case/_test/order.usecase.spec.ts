import { Test, TestingModule } from '@nestjs/testing';
import {
  BadGatewayException,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { DataSource, EntityManager } from 'typeorm';
import { OrderUseCase } from '../order.usecase';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { Wallet } from 'src/Aplications/service/wallet';
import { Supplier } from 'src/Aplications/service/supplier';
import { EventsGateway } from 'src/Aplications/gateway/events.gateway';
import { CreateOrderDto } from 'src/Aplications/dto/order.dto';
import {
  WebhookPaymentDto,
  WebhookSupplierDto,
} from 'src/Aplications/dto/webhook.dto';
import { Order } from 'src/Domains/entities/order.entity';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';

describe('OrderUseCase', () => {
  const mockOrderRepository = {
    createWithTransaction: jest.fn(),
    updateWithTransaction: jest.fn(),
    update: jest.fn(),
    claimForSend: jest.fn(),
    getOrderDetail: jest.fn(),
    getById: jest.fn(),
    getByTransactionId: jest.fn(),
    get: jest.fn(),
  };
  const mockWallet = {
    getPayment: jest.fn(),
    getPaymentStatus: jest.fn(),
  };
  const mockSupplier = {
    buy: jest.fn(),
    getStatus: jest.fn(),
    getServices: jest.fn(),
  };
  const mockEntityManager = {} as EntityManager;
  const mockDataSource = {
    query: jest.fn(),
    transaction: jest.fn(),
  };
  const mockSocket = {
    sendOrderDetail: jest.fn(),
  };
  const mockConfigService = {
    get: jest.fn(),
  };
  const mockLogger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  };

  let usecase: OrderUseCase;
  let orderRepository: typeof mockOrderRepository;
  let wallet: typeof mockWallet;
  let supplier: typeof mockSupplier;
  let dataSource: typeof mockDataSource;
  let socket: typeof mockSocket;
  let configService: typeof mockConfigService;

  const makeOrder = (data: Partial<Order>): Order =>
    Object.assign(new Order(), data);

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderUseCase,
        { provide: AbstractOrderRepository, useValue: mockOrderRepository },
        { provide: Wallet, useValue: mockWallet },
        { provide: Supplier, useValue: mockSupplier },
        { provide: DataSource, useValue: mockDataSource },
        { provide: EventsGateway, useValue: mockSocket },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: WINSTON_MODULE_PROVIDER, useValue: mockLogger },
      ],
    }).compile();

    usecase = module.get<OrderUseCase>(OrderUseCase);
    orderRepository = module.get(AbstractOrderRepository);
    wallet = module.get(Wallet);
    supplier = module.get(Supplier);
    dataSource = module.get(DataSource);
    socket = module.get(EventsGateway);
    configService = module.get(ConfigService);

    dataSource.transaction.mockImplementation(
      (callback: (em: EntityManager) => Promise<unknown>) =>
        callback(mockEntityManager),
    );
    configService.get.mockReturnValue(undefined);
    orderRepository.update.mockResolvedValue(undefined);
    orderRepository.claimForSend.mockResolvedValue(true);
    wallet.getPaymentStatus.mockResolvedValue('completed');
    supplier.buy.mockResolvedValue({
      transactionId: 'trx-1',
      status: 'success',
    });
    supplier.getStatus.mockResolvedValue('success');
  });

  describe('createOrderAndGetPayment', () => {
    const createOrderDto: CreateOrderDto = {
      product: 'Xl 25.000',
      product_code: 'XLP25',
      phone_number: '081234567890',
      category_id: 'a2578022-d02c-45fe-804a-cc61209125b8',
    };

    it('should compute the price from the catalog and return the orderId', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([{ slug: 'pulsa-reguler' }]);
      supplier.getServices.mockResolvedValue([
        { code: 'XLP25', name: 'Xl 25.000', price: 25223, status: 'available' },
      ]);
      orderRepository.createWithTransaction.mockResolvedValue(
        makeOrder({ id: 'order-1' }),
      );
      orderRepository.getById.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1', amount: 25223 }),
      );
      wallet.getPayment.mockResolvedValue({
        total_payment: 25223,
        payment_number: 'QR',
        expired_at: '2026-09-04 10:18:05.722+07',
      });

      // Action
      const result = await usecase.createOrderAndGetPayment(
        'user-1',
        createOrderDto,
      );

      // Assert
      expect(result).toStrictEqual({ orderId: 'order-1' });
      expect(supplier.getServices).toHaveBeenCalledWith(
        'TELKOMSEL',
        'pulsa-reguler',
      );
      expect(wallet.getPayment).toHaveBeenCalledWith('order-1', 25223);
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ payment_status: 'pending' }),
      );
    });

    it('should reject when the category does not exist', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-1', createOrderDto),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(supplier.getServices).not.toHaveBeenCalled();
    });

    it('should reject when the phone number brand is unknown', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([{ slug: 'pulsa-reguler' }]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-1', {
          ...createOrderDto,
          phone_number: '0299123456',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(supplier.getServices).not.toHaveBeenCalled();
    });

    it('should reject when the product is not in the supplier catalog', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([{ slug: 'pulsa-reguler' }]);
      supplier.getServices.mockResolvedValue([
        { code: 'OTHER', name: 'Other', price: 1000, status: 'available' },
      ]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-1', createOrderDto),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(orderRepository.createWithTransaction).not.toHaveBeenCalled();
    });

    it('should reject when the product price is invalid', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([{ slug: 'pulsa-reguler' }]);
      supplier.getServices.mockResolvedValue([
        { code: 'XLP25', name: 'Xl 25.000', price: 0, status: 'available' },
      ]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-1', createOrderDto),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should mark the order as failed when the payment gateway errors', async () => {
      // Arrange
      dataSource.query.mockResolvedValue([{ slug: 'pulsa-reguler' }]);
      supplier.getServices.mockResolvedValue([
        { code: 'XLP25', name: 'Xl 25.000', price: 25223, status: 'available' },
      ]);
      orderRepository.createWithTransaction.mockResolvedValue(
        makeOrder({ id: 'order-1' }),
      );
      orderRepository.getById.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1', amount: 25223 }),
      );
      wallet.getPayment.mockRejectedValue(new Error('gateway down'));

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-1', createOrderDto),
      ).rejects.toBeInstanceOf(BadGatewayException);
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ payment_status: 'failed' }),
      );
    });
  });

  describe('getOrderById', () => {
    it('should return the order detail when called without a userId', async () => {
      // Arrange
      const detail = { id: 'order-1' } as OrderResult;
      orderRepository.getOrderDetail.mockResolvedValue(detail);

      // Action
      const result = await usecase.getOrderById('order-1');

      // Assert
      expect(result).toBe(detail);
      expect(orderRepository.getById).not.toHaveBeenCalled();
    });

    it('should return the order detail when the owner matches', async () => {
      // Arrange
      const detail = { id: 'order-1' } as OrderResult;
      orderRepository.getById.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1' }),
      );
      orderRepository.getOrderDetail.mockResolvedValue(detail);

      // Action
      const result = await usecase.getOrderById('order-1', 'user-1');

      // Assert
      expect(result).toBe(detail);
      expect(orderRepository.getById).toHaveBeenCalledWith('order-1');
    });

    it('should return 404 when the order belongs to another user', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-2' }),
      );

      // Action & Assert
      await expect(
        usecase.getOrderById('order-1', 'user-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(orderRepository.getOrderDetail).not.toHaveBeenCalled();
    });
  });

  describe('getOrders', () => {
    const query: OrderQueryParams = {
      page: 1,
      limit: 10,
      product_name: '',
      category_name: '',
      delivered_status: '',
    };

    it('should return the paginated orders', async () => {
      // Arrange
      const items: OrdersResult[] = [
        {
          id: 'order-1',
          product: 'Xl 25.000',
          total_payment: 25223,
          payment_status: 'completed',
          delivered_status: 'success',
          created_at: '2026-09-04T10:18:05.722Z',
          category_name: 'Pulsa Reguler',
        },
      ];
      const pagination: PaginationResult<OrdersResult> = {
        items,
        meta: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
      };
      orderRepository.get.mockResolvedValue(pagination);

      // Action
      const result = await usecase.getOrders('user-1', query);

      // Assert
      expect(result).toBe(pagination);
      expect(orderRepository.get).toHaveBeenCalledWith('user-1', query);
    });

    it('should return an empty page when the user has no orders', async () => {
      // Arrange
      orderRepository.get.mockResolvedValue({
        items: [],
        meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 },
      });

      // Action
      const result = await usecase.getOrders('user-1', query);

      // Assert
      expect(result.items).toHaveLength(0);
      expect(result.meta.totalItems).toEqual(0);
    });

    it('should propagate repository errors', async () => {
      // Arrange
      orderRepository.get.mockRejectedValue(new Error('db down'));

      // Action & Assert
      await expect(usecase.getOrders('user-1', query)).rejects.toThrow(
        'db down',
      );
    });
  });

  describe('deliverOrder', () => {
    const webhookPayment: WebhookPaymentDto = {
      amount: 25223,
      order_id: 'order-1',
      project: 'pulsa-online',
      status: 'completed',
      payment_method: 'qris',
      completed_at: '2026-09-04 10:18:05.722+07',
    };

    const makeReadyToSendOrder = (): Order =>
      makeOrder({
        id: 'order-1',
        user_id: 'user-1',
        amount: 25223,
        phone_number: '081234567890',
        product_code: 'XLP25',
      });

    it('should deliver the order when no webhook secret is configured', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());

      // Action
      const result = await usecase.deliverOrder(webhookPayment);

      // Assert
      expect(result).toStrictEqual({ message: 'success' });
      expect(orderRepository.claimForSend).toHaveBeenCalledWith('order-1');
      expect(supplier.buy).toHaveBeenCalledWith('081234567890', 'XLP25');
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({
          delivered_status: 'success',
          supplier_trx_id: 'trx-1',
        }),
      );
      expect(socket.sendOrderDetail).toHaveBeenCalledWith(
        'user-1',
        'Pembayaran berhasil',
      );
    });

    it('should deliver the order when the webhook secret matches', async () => {
      // Arrange
      configService.get.mockReturnValue('rahasia');
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());

      // Action
      const result = await usecase.deliverOrder(webhookPayment, 'rahasia');

      // Assert
      expect(result).toStrictEqual({ message: 'success' });
    });

    it('should reject with 401 when the webhook secret does not match', async () => {
      // Arrange
      configService.get.mockReturnValue('rahasia');

      // Action & Assert
      await expect(
        usecase.deliverOrder(webhookPayment, 'salah'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(orderRepository.getById).not.toHaveBeenCalled();
    });

    it('should not deliver when the payment is not completed', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());
      wallet.getPaymentStatus.mockResolvedValue('pending');

      // Action
      const result = await usecase.deliverOrder(webhookPayment);

      // Assert
      expect(result).toStrictEqual({ message: 'pembayaran belum selesai' });
      expect(orderRepository.claimForSend).not.toHaveBeenCalled();
      expect(supplier.buy).not.toHaveBeenCalled();
    });

    it('should not double-deliver when the order is already claimed', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());
      orderRepository.claimForSend.mockResolvedValue(false);

      // Action
      const result = await usecase.deliverOrder(webhookPayment);

      // Assert
      expect(result).toStrictEqual({ message: 'sudah diproses' });
      expect(supplier.buy).not.toHaveBeenCalled();
    });

    it('should mark the delivery as failed when the supplier errors', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());
      supplier.buy.mockRejectedValue(new Error('supplier 081234567890 down'));

      // Action
      const result = await usecase.deliverOrder(webhookPayment);

      // Assert
      expect(result).toStrictEqual({
        message: 'produk belum terkirim (status: failed)',
      });
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ delivered_status: 'failed' }),
      );
      expect(mockLogger.error).toHaveBeenCalled();
    });

    it('should not reply success while the supplier status is not final', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(makeReadyToSendOrder());
      supplier.buy.mockResolvedValue({
        transactionId: 'trx-1',
        status: 'processing',
      });

      // Action
      const result = await usecase.deliverOrder(webhookPayment);

      // Assert
      expect(result).toStrictEqual({
        message: 'produk belum terkirim (status: processing)',
      });
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ delivered_status: 'processing' }),
      );
    });
  });

  describe('sendStatus', () => {
    const makeSupplierWebhook = (
      data: Record<string, unknown> | Record<string, unknown>[],
    ): WebhookSupplierDto => {
      const webhook = new WebhookSupplierDto();
      webhook.result = 'success';
      webhook.message = 'ok';
      webhook.data = data as unknown as WebhookSupplierDto['data'];
      return webhook;
    };

    it('should update the delivered status from the supplier (object data)', async () => {
      // Arrange
      orderRepository.getByTransactionId.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1' }),
      );
      supplier.getStatus.mockResolvedValue('success');

      // Action
      const result = await usecase.sendStatus(
        makeSupplierWebhook({ trxid: 'trx-1' }),
      );

      // Assert
      expect(result).toStrictEqual({ message: 'success get response' });
      expect(orderRepository.getByTransactionId).toHaveBeenCalledWith('trx-1');
      expect(supplier.getStatus).toHaveBeenCalledWith('trx-1');
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ delivered_status: 'success' }),
      );
      expect(socket.sendOrderDetail).toHaveBeenCalledWith(
        'user-1',
        'Produk is success with trxid trx-1',
      );
    });

    it('should read the trxid from the first array item', async () => {
      // Arrange
      orderRepository.getByTransactionId.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1' }),
      );

      // Action
      const result = await usecase.sendStatus(
        makeSupplierWebhook([{ trxid: 'trx-1' }]),
      );

      // Assert
      expect(result).toStrictEqual({ message: 'success get response' });
      expect(orderRepository.getByTransactionId).toHaveBeenCalledWith('trx-1');
    });

    it('should report when the trxid is missing', async () => {
      // Arrange & Action
      const result = await usecase.sendStatus(makeSupplierWebhook({}));

      // Assert
      expect(result).toStrictEqual({
        message: 'trxid tidak ada di body webhook',
      });
      expect(orderRepository.getByTransactionId).not.toHaveBeenCalled();
    });

    it('should report when the supplier status is not available yet', async () => {
      // Arrange
      orderRepository.getByTransactionId.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1' }),
      );
      supplier.getStatus.mockResolvedValue(null);

      // Action
      const result = await usecase.sendStatus(
        makeSupplierWebhook({ trxid: 'trx-1' }),
      );

      // Assert
      expect(result).toStrictEqual({
        message: 'status supplier belum tersedia',
      });
      expect(orderRepository.update).not.toHaveBeenCalled();
    });

    it('should log an error when the supplier reports failure', async () => {
      // Arrange
      orderRepository.getByTransactionId.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-1' }),
      );
      supplier.getStatus.mockResolvedValue('failed');

      // Action
      const result = await usecase.sendStatus(
        makeSupplierWebhook({ trxid: 'trx-1' }),
      );

      // Assert
      expect(result).toStrictEqual({ message: 'success get response' });
      expect(mockLogger.error).toHaveBeenCalled();
    });

    it('should reject with 401 when the webhook secret does not match', async () => {
      // Arrange
      configService.get.mockReturnValue('rahasia');

      // Action & Assert
      await expect(
        usecase.sendStatus(makeSupplierWebhook({ trxid: 'trx-1' }), 'salah'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('getStatus', () => {
    it('should return the current status without an update when nothing changed', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({
          id: 'order-1',
          user_id: 'user-1',
          amount: 1000,
          payment_status: 'pending',
          delivered_status: null,
          supplier_trx_id: null,
        }),
      );
      wallet.getPaymentStatus.mockResolvedValue('pending');

      // Action
      const result = await usecase.getStatus('order-1');

      // Assert
      expect(result).toStrictEqual({
        paymentStatus: 'pending',
        deliveredStatus: null,
      });
      expect(orderRepository.update).not.toHaveBeenCalled();
    });

    it('should deliver the order when payment completed without a supplier trx', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({
          id: 'order-1',
          user_id: 'user-1',
          amount: 1000,
          phone_number: '081234567890',
          product_code: 'XLP25',
          payment_status: 'pending',
          delivered_status: null,
          supplier_trx_id: null,
        }),
      );
      wallet.getPaymentStatus.mockResolvedValue('completed');

      // Action
      const result = await usecase.getStatus('order-1');

      // Assert
      expect(result).toStrictEqual({
        paymentStatus: 'completed',
        deliveredStatus: 'success',
      });
      expect(supplier.buy).toHaveBeenCalled();
    });

    it('should refresh the delivered status from the supplier', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({
          id: 'order-1',
          user_id: 'user-1',
          amount: 1000,
          payment_status: 'completed',
          delivered_status: 'waiting',
          supplier_trx_id: 'trx-1',
        }),
      );
      supplier.getStatus.mockResolvedValue('success');

      // Action
      const result = await usecase.getStatus('order-1');

      // Assert
      expect(result).toStrictEqual({
        paymentStatus: 'completed',
        deliveredStatus: 'success',
      });
      expect(orderRepository.update).toHaveBeenCalledWith(
        'order-1',
        expect.objectContaining({ delivered_status: 'success' }),
      );
    });

    it('should mark the delivered status as unsent when the supplier has no status', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({
          id: 'order-1',
          user_id: 'user-1',
          amount: 1000,
          payment_status: 'completed',
          delivered_status: null,
          supplier_trx_id: 'trx-1',
        }),
      );
      supplier.getStatus.mockResolvedValue(null);

      // Action
      const result = await usecase.getStatus('order-1');

      // Assert
      expect(result).toStrictEqual({
        paymentStatus: 'completed',
        deliveredStatus: 'unsent',
      });
    });

    it('should return 404 when the order belongs to another user', async () => {
      // Arrange
      orderRepository.getById.mockResolvedValue(
        makeOrder({ id: 'order-1', user_id: 'user-2' }),
      );

      // Action & Assert
      await expect(
        usecase.getStatus('order-1', 'user-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('onModuleInit', () => {
    it('should disable the reconciliation job when REKONSILIASI_MS=0', () => {
      // Arrange
      const spy = jest.spyOn(global, 'setInterval');
      configService.get.mockReturnValue('0');

      // Action
      usecase.onModuleInit();

      // Assert
      expect(spy).not.toHaveBeenCalled();
      expect(mockLogger.info).toHaveBeenCalled();
      spy.mockRestore();
    });

    it('should schedule the reconciliation job when REKONSILIASI_MS>0', () => {
      // Arrange
      jest.useFakeTimers();
      const spy = jest.spyOn(global, 'setInterval');
      configService.get.mockReturnValue('2000');

      // Action
      usecase.onModuleInit();

      // Assert
      expect(spy).toHaveBeenCalledWith(expect.anything(), 2000);
      jest.clearAllTimers();
      spy.mockRestore();
      jest.useRealTimers();
    });
  });
});
