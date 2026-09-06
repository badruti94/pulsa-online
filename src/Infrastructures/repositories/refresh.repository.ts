import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AbstractRefreshRepository } from 'src/Domains/repositories/refresh.repository';
import { RefreshTypeOrmEntity } from '../entities/refresh.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RefreshRepository extends AbstractRefreshRepository {
  constructor(
    @InjectRepository(RefreshTypeOrmEntity)
    private readonly refreshModel: Repository<RefreshTypeOrmEntity>,
  ) {
    super();
  }

  async verify(refreshToken: string): Promise<void> {
    const result = await this.refreshModel.findOneBy({
      refresh_token: refreshToken,
    });

    if (!result)
      throw new UnauthorizedException('Refresh token tidak ditemukan');
  }

  async add(refreshToken: string): Promise<void> {
    const refresh = new RefreshTypeOrmEntity();
    refresh.refresh_token = refreshToken;

    await this.refreshModel.save(refresh);
  }

  async delete(refreshToken: string): Promise<void> {
    await this.refreshModel.delete({ refresh_token: refreshToken });
  }
}
