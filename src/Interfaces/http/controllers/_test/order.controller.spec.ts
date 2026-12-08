import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { OrderController } from '../order.controller';
import { OrderUseCase } from 'src/Aplications/use_case/order.usecase';
import { CreateOrderDto } from 'src/Aplications/dto/order.dto';
import {
  WebhookPaymentDto,
  WebhookSupplierDto,
} from 'src/Aplications/dto/webhook.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';

type Handler = (...args: never[]) => unknown;
const proto = OrderController.prototype as unknown as Record<string, Handler>;
const reflector = new Reflector();

describe('OrderController', () => {
  const mockOrderUseCase = {
    createOrderAndGetPayment: jest.fn(),
    getOrders: jest.fn(),
    getOrderById: jest.fn(),
    getStatus: jest.fn(),
    deliverOrder: jest.fn(),
    sendStatus: jest.fn(),
  };

  let controller: OrderController;
  let usecase: typeof mockOrderUseCase;

  const request = {
    user: { id: 'user-1', role: 'user' },
  } as RequestWithUser;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderUseCase,
          useValue: mockOrderUseCase,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
    usecase = module.get(OrderUseCase);
  });

  describe('POST /orders', () => {
    it('should create an order for the authenticated user', async () => {
      // Arrange
      const createOrderDto: CreateOrderDto = {
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '089812314433',
        category_id: 'a2578022-d02c-45fe-804a-cc61209125b8',
      };
      usecase.createOrderAndGetPayment.mockResolvedValue({
        orderId: 'order-1',
      });
      const expected: HttpOkDto<{ orderId: string }> = {
        message: 'Order berhasil dibuat',
        data: { orderId: 'order-1' },
      };

      // Action
      const result = await controller.postOrder(createOrderDto, request);

      // Assert
      expect(result).toStrictEqual(expected);
      expect(usecase.createOrderAndGetPayment).toHaveBeenCalledWith(
        'user-1',
        createOrderDto,
      );
    });

    it('should propagate a bad request error', async () => {
      // Arrange
      usecase.createOrderAndGetPayment.mockRejectedValue(
        new BadRequestException('Kategori tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.postOrder(
          {
            product: 'Xl 25.000',
            product_code: 'XLP25',
            phone_number: '089812314433',
            category_id: 'a2578022-d02c-45fe-804a-cc61209125b8',
          },
          request,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('GET /orders', () => {
    it('should return the paginated orders of the authenticated user', async () => {
      // Arrange
      const query: OrderQueryParams = {
        page: 1,
        limit: 10,
        product_name: '',
        category_name: '',
        delivered_status: '',
      };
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
      usecase.getOrders.mockResolvedValue(pagination);
      const expected: HttpOkDto<PaginationResult<OrdersResult>> = {
        message: 'Daftar order berhasil didapatkan',
        data: pagination,
      };

      // Action
      const result = await controller.getOrders(request, query);

      // Assert
      expect(result).toStrictEqual(expected);
      expect(usecase.getOrders).toHaveBeenCalledWith('user-1', query);
    });
  });

  describe('GET /orders/:id', () => {
    it('should return a single order detail', async () => {
      // Arrange
      const detail = { id: 'order-1' } as OrderResult;
      usecase.getOrderById.mockResolvedValue(detail);

      // Action
      const result = await controller.getOrderById('order-1', request);

      // Assert
      expect(result).toStrictEqual({
        message: 'Data Order berhasil didapatkan',
        data: detail,
      });
      expect(usecase.getOrderById).toHaveBeenCalledWith('order-1', 'user-1');
    });

    it('should propagate a not found error', async () => {
      // Arrange
      usecase.getOrderById.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.getOrderById('missing', request),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('GET /orders/:id/status', () => {
    it('should return the order status', async () => {
      // Arrange
      const status = { paymentStatus: 'completed', deliveredStatus: 'success' };
      usecase.getStatus.mockResolvedValue(status);

      // Action
      const result = await controller.getStatus('order-1', request);

      // Assert
      expect(result).toStrictEqual({
        message: 'Status berhasil didapatkan',
        data: status,
      });
      expect(usecase.getStatus).toHaveBeenCalledWith('order-1', 'user-1');
    });

    it('should propagate a not found error', async () => {
      // Arrange
      usecase.getStatus.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.getStatus('missing', request),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('POST /orders/webhook/payment', () => {
    const webhookPaymentDto: WebhookPaymentDto = {
      amount: 25223,
      order_id: 'order-1',
      project: 'pulsa-online',
      status: 'completed',
      payment_method: 'qris',
      completed_at: '2026-09-04 10:18:05.722+07',
    };

    it('should forward the payment webhook with the signature header', async () => {
      // Arrange
      usecase.deliverOrder.mockResolvedValue({ message: 'success' });

      // Action
      const result = await controller.webhookPayment(
        webhookPaymentDto,
        'rahasia',
      );

      // Assert
      expect(result).toStrictEqual({ message: 'success', data: null });
      expect(usecase.deliverOrder).toHaveBeenCalledWith(
        webhookPaymentDto,
        'rahasia',
      );
    });

    it('should propagate an invalid signature error', async () => {
      // Arrange
      usecase.deliverOrder.mockRejectedValue(
        new UnauthorizedException('tanda tangan webhook tidak sah'),
      );

      // Action & Assert
      await expect(
        controller.webhookPayment(webhookPaymentDto, 'salah'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('POST /orders/webhook/supplier', () => {
    const webhookSupplierDto: WebhookSupplierDto = {
      result: 'success',
      data: {
        trxid: 'trx-1',
        data: '089812314433',
        service: 'XLP25',
        status: 'success',
        note: 'ok',
        price: 25223,
      },
      message: 'ok',
    };

    it('should forward the supplier webhook with the signature header', async () => {
      // Arrange
      usecase.sendStatus.mockResolvedValue({
        message: 'success get response',
      });

      // Action
      const result = await controller.webhookSupplier(
        webhookSupplierDto,
        'rahasia',
      );

      // Assert
      expect(result).toStrictEqual({
        message: 'success get response',
        data: null,
      });
      expect(usecase.sendStatus).toHaveBeenCalledWith(
        webhookSupplierDto,
        'rahasia',
      );
    });

    it('should propagate an invalid signature error', async () => {
      // Arrange
      usecase.sendStatus.mockRejectedValue(
        new UnauthorizedException('tanda tangan webhook tidak sah'),
      );

      // Action & Assert
      await expect(
        controller.webhookSupplier(webhookSupplierDto, 'salah'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('route metadata', () => {
    it('should require the user role and guards on user routes', () => {
      // Arrange
      const userRoutes = [
        'postOrder',
        'getOrders',
        'getOrderById',
        'getStatus',
      ];

      // Assert
      for (const name of userRoutes) {
        expect(reflector.get<string[]>(Roles, proto[name])).toEqual(['user']);
        expect(reflector.get<unknown[]>('__guards__', proto[name])).toContain(
          JwtAuthGuard,
        );
        expect(reflector.get<unknown[]>('__guards__', proto[name])).toContain(
          RolesGuard,
        );
      }
    });

    it('should leave the webhook routes unguarded (public)', () => {
      // Assert
      expect(
        reflector.get<string[]>(Roles, proto.webhookPayment),
      ).toBeUndefined();
      expect(
        reflector.get<unknown[]>('__guards__', proto.webhookPayment),
      ).toBeUndefined();
      expect(
        reflector.get<unknown[]>('__guards__', proto.webhookSupplier),
      ).toBeUndefined();
    });
  });
});
