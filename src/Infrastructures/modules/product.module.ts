import { Module } from '@nestjs/common';
import { ProductController } from 'src/Interfaces/http/controllers/product.controller';
import { ProductUseCase } from 'src/Aplications/use_case/product.usecase';
import { Supplier } from 'src/Aplications/service/supplier';
import { SupplierVipReseller } from '../service/supplier-vip-reseller';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [ProductController],
  providers: [
    {
      provide: Supplier,
      useClass: SupplierVipReseller,
    },
    ProductUseCase,
  ],
})
export class ProductModule {}
