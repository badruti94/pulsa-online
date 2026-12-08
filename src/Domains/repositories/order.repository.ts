import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { Order } from '../entities/order.entity';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import { EntityManager } from 'typeorm';

export abstract class AbstractOrderRepository {
  abstract createWithTransaction(
    order: Order,
    entityManager: EntityManager,
  ): Promise<Order>;
  abstract updateWithTransaction(
    id: string,
    order: Order,
    entityManager: EntityManager,
  ): Promise<void>;
  abstract update(id: string, order: Order): Promise<void>;
  abstract claimForSend(id: string, maxAttempts?: number): Promise<boolean>;
  abstract getOrderDetail(id: string): Promise<OrderResult>;
  abstract getById(id: string): Promise<Order>;
  abstract getByTransactionId(transactionId: string): Promise<Order>;
  abstract get(
    userId: string,
    query: OrderQueryParams,
  ): Promise<PaginationResult<OrdersResult>>;
}
