import { Entity, PrimaryColumn } from 'typeorm';

@Entity('refresh_token')
export class RefreshTypeOrmEntity {
  @PrimaryColumn()
  refresh_token: string;
}
