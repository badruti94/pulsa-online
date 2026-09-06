import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderTypeOrmEntity } from '../entities/order.entity';
import { OrderController } from 'src/Interfaces/http/controllers/order.controller';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { OrderRepository } from '../repositories/order.repository';
import { OrderUseCase } from 'src/Aplications/use_case/order.usecase';
import { Wallet } from 'src/Aplications/service/wallet';
import { WalletPakasir } from '../service/wallet-pakasir';
import { HttpModule } from '@nestjs/axios';
import { Supplier } from 'src/Aplications/service/supplier';
import { SupplierVipReseller } from '../service/supplier-vip-reseller';
import { EventsGateway } from 'src/Aplications/gateway/events.gateway';
import { EventsGatewaySocket } from '../gateway/events-socket.gateway';

@Module({
  imports: [TypeOrmModule.forFeature([OrderTypeOrmEntity]), HttpModule],
  controllers: [OrderController],
  providers: [
    {
      provide: AbstractOrderRepository,
      useClass: OrderRepository,
    },
    {
      provide: Wallet,
      useClass: WalletPakasir,
    },
    {
      provide: Supplier,
      useClass: SupplierVipReseller,
    },
    {
      provide: EventsGateway,
      useClass: EventsGatewaySocket,
    },
    OrderUseCase,
  ],
})
export class OrderModule {}
