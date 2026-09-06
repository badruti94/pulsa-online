import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Supplier } from 'src/Aplications/service/supplier';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';
import { SupplierResponse } from 'src/Commons/interface/wallet';

@Injectable()
export class SupplierVipReseller extends Supplier {
  private apiKey: string;
  private sign: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    super();

    this.apiKey = configService.get<string>('SUPPLIER_API_KEY') as string;
    this.sign = configService.get<string>('SUPPLIER_SIGN') as string;
  }

  async buy(noHp: string, service: string): Promise<SupplierResponse> {
    const url = `http://localhost:3002/supplier`;

    const { data } = await firstValueFrom(
      this.httpService.post<{
        data: {
          trxid: 'some1d';
          status: 'waiting';
        };
      }>(url, {
        key: this.apiKey,
        sign: this.sign,
        type: 'order',
        service,
        data_no: noHp,
      }),
    );

    const response: SupplierResponse = {
      transactionId: data.data.trxid,
      status: data.data.status,
    };

    return response;
  }

  async getStatus(transactionId: string): Promise<string | null> {
    if (!transactionId) return null;
    const url = `http://localhost:3002/supplier/status`;

    const { data } = await firstValueFrom(
      this.httpService.post<{
        data: {
          status: string;
        }[];
      }>(url, {
        key: this.apiKey,
        sign: this.sign,
        type: 'status',
        trxid: transactionId,
      }),
    );

    return data.data[0].status;
  }

  async getServices(
    brand: string,
    type: string,
  ): Promise<SupplierServicesResponse[]> {
    const url = 'https://vip-reseller.co.id/api/prepaid';

    const payload = new URLSearchParams({
      key: this.apiKey,
      sign: this.sign,
      type: 'services',
      filter_type: 'brand',
      filter_value: brand,
    }).toString();

    const { data } = await firstValueFrom(
      this.httpService.post<{
        data: {
          code: string;
          name: string;
          price: {
            basic: number;
            premium: number;
            special: number;
          };
          status: string;
          type: string;
        }[];
      }>(url, payload, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }),
    );

    const result = data.data
      .filter((item) => item.type === type)
      .map((item) => ({
        code: item.code,
        name: item.name,
        price: item.price.basic,
        status: item.status,
      }));

    return result;
  }
}
