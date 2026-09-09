import { Inject, Injectable } from '@nestjs/common';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { CreateOrderDto } from '../dto/order.dto';
import { Wallet } from '../service/wallet';
import { Order } from 'src/Domains/entities/order.entity';
import { DataSource, EntityManager } from 'typeorm';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import { Supplier } from '../service/supplier';
import { EventsGateway } from '../gateway/events.gateway';
import { WebhookPaymentDto, WebhookSupplierDto } from '../dto/webhook.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class OrderUseCase {
  constructor(
    private readonly orderRepository: AbstractOrderRepository,
    private readonly wallet: Wallet,
    private readonly supplier: Supplier,
    private readonly dataSource: DataSource,
    private readonly socket: EventsGateway,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async createOrderAndGetPayment(
    userId: string,
    createOrderDto: CreateOrderDto,
  ) {
    return await this.dataSource.transaction(
      async (entityManager: EntityManager) => {
        let order = new Order();
        Object.assign(order, createOrderDto);
        order.user_id = userId;
        order = await this.orderRepository.createWithTransaction(
          order,
          entityManager,
        );

        const wallet = await this.wallet.getPayment(
          order.id,
          createOrderDto.amount,
        );
        order.payment_status = 'pending';
        Object.assign(order, wallet);

        await this.orderRepository.updateWithTransaction(
          order.id,
          order,
          entityManager,
        );

        return { orderId: order.id };
      },
    );
  }

  async getOrderById(id: string) {
    return await this.orderRepository.getOrderDetail(id);
  }

  async getOrders(userId: string, orderQuery: OrderQueryParams) {
    return await this.orderRepository.get(userId, orderQuery);
  }

  async deliverOrder(webhookDto: WebhookPaymentDto) {
    const order = await this.orderRepository.getById(webhookDto.order_id);

    order.payment_status = webhookDto.status;

    try {
      const supplierPulsa = await this.supplier.buy(
        order.phone_number,
        order.product_code,
      );
      order.supplier_trx_id = supplierPulsa.transactionId;
      order.delivered_status = supplierPulsa.status;
    } catch (error) {
      if (error instanceof Error)
        this.logger.error(`${error.message} OrderID: ${order.id}`);

      order.delivered_status = 'failed';
    }

    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(order.user_id, 'Pembayaran berhasil');

    return { message: 'success' };
  }

  async sendStatus(webhookDto: WebhookSupplierDto) {
    if (webhookDto.data.status === 'failed')
      this.logger.error(`Produk is failed with trxid ${webhookDto.data.trxid}`);

    const order = await this.orderRepository.getByTransactionId(
      webhookDto.data.trxid,
    );
    order.delivered_status = webhookDto.data.status;
    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(
      order.user_id,
      `Produk is ${webhookDto.data.status} with trxid ${webhookDto.data.trxid}`,
    );

    return { message: 'success get response' };
  }

  async getStatus(orderId: string) {
    const order = await this.orderRepository.getById(orderId);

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
