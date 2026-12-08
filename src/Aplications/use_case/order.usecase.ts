import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { CreateOrderDto } from '../dto/order.dto';
import { Wallet } from '../service/wallet';
import { Order } from 'src/Domains/entities/order.entity';
import { DataSource, EntityManager } from 'typeorm';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import { Supplier } from '../service/supplier';
import { EventsGateway } from '../gateway/events.gateway';
import { WebhookPaymentDto, WebhookSupplierDto } from '../dto/webhook.dto';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import * as supplierHelper from 'src/Commons/helpers/supplier.helper';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class OrderUseCase implements OnModuleInit {
  private isReconciling = false;

  onModuleInit() {
    const interval = Number(
      this.configService.get<string>('REKONSILIASI_MS') ?? 60_000,
    );
    if (!Number.isFinite(interval) || interval <= 0) {
      this.logger.info(
        'Job rekonsiliasi berkala dimatikan (REKONSILIASI_MS=0)',
      );
      return;
    }

    const timer = setInterval(() => {
      void this.pendingReconciliation();
    }, interval);
    timer.unref?.();
    this.logger.info(`Job rekonsiliasi berkala aktif tiap ${interval} ms`);
  }

  private async pendingReconciliation(): Promise<void> {
    if (this.isReconciling) return;
    this.isReconciling = true;

    try {
      const rows = await this.dataSource.query<{ id: string }[]>(
        `SELECT id FROM orders
          WHERE payment_status = 'completed'
            AND supplier_trx_id IS NULL
            AND COALESCE(delivered_status, '') NOT IN ('success', 'processing')
            AND COALESCE(delivered_attempts, 0) < 3
          ORDER BY created_at ASC
          LIMIT 20`,
      );

      for (const { id } of rows) {
        try {
          const order = await this.orderRepository.getById(id);
          const result = await this.processDelivery(order);
          this.logger.info(
            `Rekonsiliasi berkala order ${id}: ${result.message}`,
          );
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          this.logger.error(
            `Rekonsiliasi order ${id} gagal: ${this.maskPhoneNumber(message)}`,
          );
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Rekonsiliasi berkala terhenti: ${this.maskPhoneNumber(message)}`,
      );
    } finally {
      this.isReconciling = false;
    }
  }

  constructor(
    private readonly orderRepository: AbstractOrderRepository,
    private readonly wallet: Wallet,
    private readonly supplier: Supplier,
    private readonly dataSource: DataSource,
    private readonly socket: EventsGateway,
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async createOrderAndGetPayment(
    userId: string,
    createOrderDto: CreateOrderDto,
  ) {
    const paymentAmount = await this.calculatePriceFromCatalog(createOrderDto);

    const orderId = await this.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const order = new Order();
        Object.assign(order, createOrderDto);
        order.amount = paymentAmount;
        order.user_id = userId;

        const saved = await this.orderRepository.createWithTransaction(
          order,
          entityManager,
        );

        return saved.id;
      },
    );

    const order = await this.orderRepository.getById(orderId);

    try {
      const wallet = await this.wallet.getPayment(orderId, paymentAmount);
      order.payment_status = 'pending';
      Object.assign(order, wallet);

      await this.orderRepository.update(orderId, order);
    } catch (error) {
      order.payment_status = 'failed';
      await this.orderRepository.update(orderId, order);

      const message =
        error instanceof Error ? error.message : 'penyebab tidak diketahui';
      this.logger.error(
        `Gagal meminta pembayaran order ${orderId}: ${this.maskPhoneNumber(message)}`,
      );
      throw new BadGatewayException('Gagal menghubungi penyimpanan pembayaran');
    }

    return { orderId };
  }

  private async calculatePriceFromCatalog(
    createOrderDto: CreateOrderDto,
  ): Promise<number> {
    const category = await this.dataSource.query<{ slug: string }[]>(
      'SELECT slug FROM categories WHERE id = $1 LIMIT 1',
      [createOrderDto.category_id],
    );
    if (category.length === 0)
      throw new BadRequestException('Kategori tidak ditemukan');

    const brand = supplierHelper.getBrandByNoHp(createOrderDto.phone_number);
    if (brand === 'UNKNOWN')
      throw new BadRequestException('Nomor HP tidak dikenali');

    const services = await this.supplier.getServices(brand, category[0].slug);
    const product = services.find(
      (item) => item.code === createOrderDto.product_code,
    );
    if (!product)
      throw new BadRequestException('Produk tidak ada di katalog supplier');

    const price = Number(product.price);
    if (!Number.isFinite(price) || price <= 0)
      throw new BadRequestException('Harga produk tidak valid');

    return price;
  }

  private async ensureOrderOwner(orderId: string, userId: string) {
    const order = await this.orderRepository.getById(orderId);

    if (order.user_id !== userId)
      throw new NotFoundException('Order tidak ditemukan');

    return order;
  }

  async getOrderById(id: string, userId?: string) {
    if (userId) await this.ensureOrderOwner(id, userId);

    return await this.orderRepository.getOrderDetail(id);
  }

  async getOrders(userId: string, orderQuery: OrderQueryParams) {
    return await this.orderRepository.get(userId, orderQuery);
  }

  async deliverOrder(webhookDto: WebhookPaymentDto, signature?: string) {
    this.verifyWebhookSignature(signature);

    const order = await this.orderRepository.getById(webhookDto.order_id);
    return await this.processDelivery(order);
  }

  private async processDelivery(order: Order) {
    const paymentStatus = await this.wallet.getPaymentStatus(
      order.id,
      order.amount,
    );

    if (paymentStatus !== 'completed')
      return { message: 'pembayaran belum selesai' };

    const canSend = await this.orderRepository.claimForSend(order.id);
    if (!canSend) return { message: 'sudah diproses' };

    order.payment_status = 'completed';

    try {
      const pulsaSupplier = await this.supplier.buy(
        order.phone_number,
        order.product_code,
      );
      order.supplier_trx_id = pulsaSupplier.transactionId;
      order.delivered_status = pulsaSupplier.status;
    } catch (error) {
      if (error instanceof Error)
        this.logger.error(
          `${this.maskPhoneNumber(error.message)} OrderID: ${order.id}`,
        );

      order.delivered_status = 'failed';
    }

    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(order.user_id, 'Pembayaran berhasil');

    if (order.delivered_status === 'success') return { message: 'success' };

    return {
      message: `produk belum terkirim (status: ${
        order.delivered_status ?? 'tidak diketahui'
      })`,
    };
  }

  async sendStatus(webhookDto: WebhookSupplierDto, signature?: string) {
    this.verifyWebhookSignature(signature);

    const trxid = this.getTrxId(webhookDto);
    if (!trxid) return { message: 'trxid tidak ada di body webhook' };

    const order = await this.orderRepository.getByTransactionId(trxid);

    const statusSupplier = await this.supplier.getStatus(
      order.supplier_trx_id ?? trxid,
    );

    if (!statusSupplier) return { message: 'status supplier belum tersedia' };

    if (statusSupplier === 'failed')
      this.logger.error(`Produk is failed with trxid ${trxid}`);

    order.delivered_status = statusSupplier;
    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(
      order.user_id,
      `Produk is ${statusSupplier} with trxid ${trxid}`,
    );

    return { message: 'success get response' };
  }

  private maskPhoneNumber(text: string): string {
    return text.replace(
      /\d{8,}/g,
      (digits) => `${digits.slice(0, 4)}****${digits.slice(-2)}`,
    );
  }

  private getTrxId(dto: WebhookSupplierDto): string | undefined {
    const data = dto.data;

    if (Array.isArray(data)) return data[0]?.trxid;
    return data?.trxid;
  }

  private verifyWebhookSignature(provided?: string): void {
    const secret = this.configService.get<string>('WEBHOOK_SECRET');
    if (!secret) return;

    const a = Buffer.from(provided ?? '');
    const b = Buffer.from(secret);
    const matches = a.length === b.length && timingSafeEqual(a, b);
    if (!matches)
      throw new UnauthorizedException('tanda tangan webhook tidak sah');
  }

  async getStatus(orderId: string, userId?: string) {
    const order = await this.orderRepository.getById(orderId);

    if (userId && order.user_id !== userId)
      throw new NotFoundException('Order tidak ditemukan');

    let isUpdated = false;

    if (order.payment_status !== 'completed') {
      const newPaymentStatus = await this.wallet.getPaymentStatus(
        orderId,
        order.amount,
      );
      if (newPaymentStatus && newPaymentStatus !== order.payment_status) {
        order.payment_status = newPaymentStatus;
        isUpdated = true;
      }
    }

    if (
      order.payment_status === 'completed' &&
      !order.supplier_trx_id &&
      order.delivered_status !== 'success'
    ) {
      const result = await this.processDelivery(order);
      this.logger.info(
        `Rekonsiliasi order ${order.id}: ${result.message} (kirim: ${order.delivered_status ?? '-'})`,
      );

      return {
        paymentStatus: order.payment_status,
        deliveredStatus: order.delivered_status,
      };
    }

    const isFinalStatus =
      order.delivered_status === 'success' ||
      order.delivered_status === 'failed';

    if (!isFinalStatus && order.supplier_trx_id) {
      const supplierStatus = await this.supplier.getStatus(
        order.supplier_trx_id,
      );

      if (supplierStatus) {
        order.delivered_status = supplierStatus;
        isUpdated = true;
      } else {
        if (!order.delivered_status) {
          order.delivered_status = 'unsent';
          isUpdated = true;
        }
      }
    }

    if (isUpdated) {
      await this.orderRepository.update(orderId, order);
    }

    return {
      paymentStatus: order.payment_status,
      deliveredStatus: order.delivered_status,
    };
  }
}
