import { HttpService } from '@nestjs/axios';
import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Supplier } from 'src/Aplications/service/supplier';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';
import { SupplierResponse } from 'src/Commons/interface/wallet';

@Injectable()
export class SupplierVipReseller extends Supplier {
  private apiKey: string;
  private sign: string;
  private url: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    super();

    this.apiKey = configService.get<string>('SUPPLIER_API_KEY') as string;
    this.sign = configService.get<string>('SUPPLIER_SIGN') as string;
    this.url =
      configService.get<string>('SUPPLIER_URL') ??
      'https://vip-reseller.co.id/api/prepaid';
  }

  async buy(noHp: string, service: string): Promise<SupplierResponse> {
    const payload = new URLSearchParams({
      key: this.apiKey,
      sign: this.sign,
      type: 'order',
      service,
      data_no: noHp,
    }).toString();

    const { data } = await firstValueFrom(
      this.httpService.post<{
        result: boolean;
        data: {
          trxid: string;
          status: string;
        };
        message: string;
      }>(this.url, payload, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }),
    );

    if (!data.result) throw new UnprocessableEntityException(`${data.message}`);

    const response: SupplierResponse = {
      transactionId: data.data.trxid,
      status: data.data.status,
    };

    return response;
  }

  async getStatus(transactionId: string): Promise<string | null> {
    if (!transactionId) return null;

    const payload = new URLSearchParams({
      key: this.apiKey,
      sign: this.sign,
      type: 'status',
      trxid: transactionId,
    }).toString();

    const { data } = await firstValueFrom(
      this.httpService.post<{
        data: {
          status: string;
        }[];
      }>(this.url, payload, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }),
    );

    return data.data[0].status;
  }

  async getServices(
    brand: string,
    type: string,
  ): Promise<SupplierServicesResponse[]> {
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
      }>(this.url, payload, {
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
