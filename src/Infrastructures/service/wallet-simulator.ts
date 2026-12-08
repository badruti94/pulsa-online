import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { firstValueFrom } from 'rxjs';
import { Logger } from 'winston';
import { Wallet } from 'src/Aplications/service/wallet';
import { WalletResponse } from 'src/Commons/interface/wallet';

interface PaymentCreateResponse {
  payment: {
    total_payment: number;
    payment_number: string;
    expired_at: string;
  };
}

interface PaymentDetailResponse {
  transaction: {
    status: string;
  };
}

@Injectable()
export class WalletSimulator extends Wallet {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly project: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    super();

    this.baseUrl = (
      this.configService.get<string>('PAYMENT_SIMULATOR_URL') ??
      'http://localhost:4000'
    ).replace(/\/+$/, '');
    this.apiKey =
      this.configService.get<string>('PAYMENT_SIMULATOR_API_KEY') ?? '';
    this.project =
      this.configService.get<string>('PAYMENT_SIMULATOR_PROJECT') ??
      'toko-buku';
  }

  async getPayment(orderId: string, amount: number): Promise<WalletResponse> {
    const { data } = await firstValueFrom(
      this.httpService.post<PaymentCreateResponse>(
        `${this.baseUrl}/api/transactioncreate/qris`,
        {
          project: this.project,
          order_id: orderId,
          amount,
          api_key: this.apiKey,
        },
      ),
    );
    console.log(data);

    this.logger.info(
      `[WalletSimulator] QR dibuat untuk order ${orderId}: ${data.payment.payment_number}`,
    );

    return {
      total_payment: data.payment.total_payment,
      payment_number: data.payment.payment_number,
      expired_at: data.payment.expired_at,
    };
  }

  async getPaymentStatus(orderId: string, amount: number): Promise<string> {
    const { data } = await firstValueFrom(
      this.httpService.get<PaymentDetailResponse>(
        `${this.baseUrl}/api/transactiondetail`,
        {
          params: {
            project: this.project,
            order_id: orderId,
            amount,
          },
          headers: { 'x-api-key': this.apiKey },
        },
      ),
    );

    this.logger.info(
      `[WalletSimulator] Status order ${orderId}: ${data.transaction.status}`,
    );

    return data.transaction.status;
  }
}
