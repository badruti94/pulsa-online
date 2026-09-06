import { Injectable } from '@nestjs/common';
import { Supplier } from '../service/supplier';
import * as supplierHelper from 'src/Commons/helpers/supplier.helper';

@Injectable()
export class ProductUseCase {
  constructor(private readonly supplier: Supplier) {}

  async get(phoneNumber: string, type: string) {
    const brand = supplierHelper.getBrandByNoHp(phoneNumber);
    if (brand === 'UNKNOWN') return [];

    return await this.supplier.getServices(brand, type);
  }
}
