import { HttpService } from '@nestjs/axios';
import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Wallet } from 'src/Aplications/service/wallet';
import { WalletResponse } from 'src/Commons/interface/wallet';

@Injectable()
export class WalletPakasir extends Wallet {
  private slug: string;
  private api_key: string;
  private baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    super();

    this.slug = configService.get<string>('PROJECT_SLUG') as string;
    this.api_key = configService.get<string>('API_KEY') as string;
    this.baseUrl = (
      configService.get<string>('PAKASIR_BASE_URL') ??
      'https://app.pakasir.com/api'
    ).replace(/\/+$/, '');
  }

  async getPayment(orderId: string, amount: number): Promise<WalletResponse> {
    const url = `${this.baseUrl}/transactioncreate/qris`;

    const { data } = await firstValueFrom(
      this.httpService.post<{
        payment: {
          total_payment: number;
          payment_number: string;
          expired_at: string;
        };
      }>(url, {
        project: this.slug,
        order_id: orderId,
        amount,
        api_key: this.api_key,
      }),
    );

    const response: WalletResponse = {
      total_payment: data.payment.total_payment,
      payment_number: data.payment.payment_number,
      expired_at: data.payment.expired_at,
    };

    return response;
  }

  async getPaymentStatus(orderId: string, amount: number): Promise<string> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get<{
          transaction: {
            status: string;
          };
        }>(`${this.baseUrl}/transactiondetail`, {
          params: { project: this.slug, amount, order_id: orderId },
          headers: { 'x-api-key': this.api_key },
        }),
      );

      return data.transaction.status;
    } catch {
      throw new BadGatewayException(
        'Gagal memeriksa status pembayaran ke penyimpanan pembayaran',
      );
    }
  }
}
