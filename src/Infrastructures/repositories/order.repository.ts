import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { OrderTypeOrmEntity } from '../entities/order.entity';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Order } from 'src/Domains/entities/order.entity';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { buildListQuery } from 'src/Commons/helpers/query.helper';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';

@Injectable()
export class OrderRepository extends AbstractOrderRepository {
  constructor(
    @InjectRepository(OrderTypeOrmEntity)
    private readonly orderModul: Repository<OrderTypeOrmEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async createWithTransaction(
    order: Order,
    entityManager: EntityManager,
  ): Promise<Order> {
    const orderEntity = new OrderTypeOrmEntity();
    Object.assign(orderEntity, order);

    const saved = await entityManager.save(orderEntity);
    return Object.assign(new Order(), saved);
  }

  async updateWithTransaction(
    id: string,
    order: Order,
    entityManager: EntityManager,
  ): Promise<void> {
    const orderEntity = new OrderTypeOrmEntity();
    Object.assign(orderEntity, order);

    const updated = await entityManager.update(
      OrderTypeOrmEntity,
      { id },
      orderEntity,
    );
    if (!updated.affected) throw new Error('update order gagal');
  }

  async update(id: string, order: Order): Promise<void> {
    const orderEntity = new OrderTypeOrmEntity();
    Object.assign(orderEntity, order);

    const updated = await this.orderModul.update({ id }, orderEntity);
    if (!updated.affected) throw new Error('update order gagal');
  }

  async getOrderDetail(id: string): Promise<OrderResult> {
    const sql = `
    SELECT o.*, c.name as category_name
    FROM orders o
    JOIN categories c ON o.category_id = c.id
    WHERE o.id = $1
    `;

    const products = await this.orderModul.query<OrderResult[]>(sql, [id]);
    if (products.length === 0)
      throw new NotFoundException('Order tidak ditemukan');

    return products[0];
  }

  async get(
    userId: string,
    query: OrderQueryParams,
  ): Promise<PaginationResult<OrdersResult>> {
    const sql = `
        SELECT o.id,
        o.product,
        o.total_payment,
        o.payment_status,
        o.delivered_status,
        o.created_at,
        c.name as category_name
        FROM orders o
        JOIN categories c ON o.category_id = c.id
      `;

    const countSql = `
        SELECT COUNT(*)::int as count
        FROM orders o
        JOIN categories c ON o.category_id = c.id
      `;

    const { itemsSql, finalCountSql, replacements, page, limit } =
      buildListQuery({
        baseSql: sql,
        countSql,
        page: query.page,
        limit: query.limit,
        filters: {
          category_name: query.category_name,
          delivered_status: query.delivered_status,
          user_id: userId,
        },
        filterHandlers: {
          category_name: (value: string) => ({
            sql: 'c.name = :category_name',
            replacements: { category_name: value },
          }),
          delivered_status: (value: string) => {
            let sql = '';
            if (value === 'unsent') {
              sql = 'o.delivered_status IS NULL';
            } else {
              sql = 'o.delivered_status = :delivered_status';
            }

            return { sql, replacements: { delivered_status: value } };
          },
          user_id: (value: string) => ({
            sql: 'o.user_id = :user_id',
            replacements: { user_id: value },
          }),
        },
      });

    const [escapedQuery, params] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const orders = await this.orderModul.query<OrdersResult[]>(
      escapedQuery,
      params,
    );

    const [escapedQueryCount, paramsCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.orderModul.query<{ count: number }[]>(
      escapedQueryCount,
      paramsCount,
    );

    const totalItems = countRow[0]?.count;
    const totalPages = Math.ceil(totalItems / limit);

    const pagination: PaginationResult<OrdersResult> = {
      items: orders,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };

    return pagination;
  }

  async getById(id: string): Promise<Order> {
    const orderEntity = await this.orderModul.findOneBy({ id });
    if (!orderEntity) throw new NotFoundException('Order tidak ditemukan');

    return Object.assign(new Order(), orderEntity);
  }

  async getByTransactionId(transactionId: string): Promise<Order> {
    const orderEntity = await this.orderModul.findOneBy({
      supplier_trx_id: transactionId,
    });
    if (!orderEntity) throw new NotFoundException('Order tidak ditemukan');

    return Object.assign(new Order(), orderEntity);
  }
}
