import { Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('refresh_token')
export class RefreshTypeOrmEntity {
  @PrimaryGeneratedColumn()
  refresh_token: string;
}
