import { Injectable } from '@nestjs/common';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { CreateOrderDto } from '../dto/order.dto';
import { Wallet } from '../service/wallet';
import { Order } from 'src/Domains/entities/order.entity';
import { DataSource, EntityManager } from 'typeorm';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import { Supplier } from '../service/supplier';
import { EventsGateway } from '../gateway/events.gateway';
import { WebhookPaymentDto, WebhookSupplierDto } from '../dto/webhook.dto';

@Injectable()
export class OrderUseCase {
  constructor(
    private readonly orderRepository: AbstractOrderRepository,
    private readonly wallet: Wallet,
    private readonly supplier: Supplier,
    private readonly dataSource: DataSource,
    private readonly socket: EventsGateway,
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
    if (webhookDto.status !== 'completed') {
      throw new Error(
        `WEBHOOK DELIVER ORDER: status not completed on order ${webhookDto.order_id}`,
      );
    }

    const order = await this.orderRepository.getById(webhookDto.order_id);

    order.payment_status = webhookDto.status;

    const supplierPulsa = await this.supplier.buy(
      order.phone_number,
      order.product_code,
    );
    order.supplier_trx_id = supplierPulsa.transactionId;
    order.delivered_status = supplierPulsa.status;

    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(order.user_id, 'Pembayaran berhasil');

    return { message: 'success' };
  }

  async sendStatus(webhookDto: WebhookSupplierDto) {
    if (webhookDto.data[0].status !== 'success') {
      throw new Error(
        `WEBHOOK SEND STATUS: status not success on order with supplier transaction id ${webhookDto.data[0].trxid}`,
      );
    }

    const order = await this.orderRepository.getByTransactionId(
      webhookDto.data[0].trxid,
    );
    order.delivered_status = webhookDto.data[0].status;
    await this.orderRepository.update(order.id, order);

    this.socket.sendOrderDetail(order.user_id, 'Produk berhasil dikirim');

    return { message: 'success' };
  }

  async getStatus(orderId: string) {
    const order = await this.orderRepository.getById(orderId);

    let paymentStatus: string | null = null;
    let deliveredStatus: string | null = null;

    paymentStatus = await this.wallet.getPaymentStatus(orderId, order.amount);
    order.payment_status = paymentStatus;

    const supplierTransactionId = order.supplier_trx_id as string;
    deliveredStatus = await this.supplier.getStatus(supplierTransactionId);
    if (deliveredStatus) order.delivered_status = deliveredStatus;

    await this.orderRepository.update(orderId, order);

    return { paymentStatus, deliveredStatus };
  }
}
