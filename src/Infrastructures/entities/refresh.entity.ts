import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('refresh_token')
export class RefreshTypeOrmEntity {
  @PrimaryColumn()
  refresh_token: string;

  @Column({ type: 'timestamptz', nullable: true })
  expired_at: Date | null;
}
