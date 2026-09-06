import { SupplierServicesResponse } from 'src/Commons/interface/supplier';
import { SupplierResponse } from 'src/Commons/interface/wallet';

export abstract class Supplier {
  abstract buy(noHp: string, service: string): Promise<SupplierResponse>;
  abstract getStatus(transactionId: string): Promise<string | null>;
  abstract getServices(
    brand: string,
    type: string,
  ): Promise<SupplierServicesResponse[]>;
}
