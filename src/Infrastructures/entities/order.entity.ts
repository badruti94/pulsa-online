import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('orders')
export class OrderTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  product: string;

  @Column()
  product_code: string;

  @Column()
  amount: number;

  @Column()
  phone_number: string;

  @Column({ type: 'integer', nullable: true })
  total_payment?: number | undefined;

  @Column({ type: 'text', nullable: true })
  payment_number?: string | undefined;

  @Column({ type: 'timestamptz', nullable: true })
  expired_at?: string | undefined;

  @Column({ type: 'varchar', nullable: true })
  payment_status?: string | undefined;

  @Column({ type: 'varchar', nullable: true })
  delivered_status?: string | undefined;

  @Column({ type: 'integer', nullable: true })
  delivered_attempts?: number | undefined;

  @Column()
  user_id: string;

  @Column()
  category_id: string;

  @Column({ type: 'varchar', nullable: true })
  supplier_trx_id?: string | undefined;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  created_at: Date;
}
