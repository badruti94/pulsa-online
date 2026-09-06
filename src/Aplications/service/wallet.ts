import { WalletResponse } from 'src/Commons/interface/wallet';

export abstract class Wallet {
  abstract getPayment(orderId: string, amount: number): Promise<WalletResponse>;
  abstract getPaymentStatus(orderId: string, amount: number): Promise<string>;
}
