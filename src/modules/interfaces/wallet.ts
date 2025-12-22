export enum WalletType {
  BASE_CONNECTOR = "BASE_CONNECTOR",
  MONETIZATION_RECEIVE = "MONETIZATION_RECEIVE",
  MONETIZATION_PAY = "MONETIZATION_PAY"
}

export default interface Wallet {
  walletType: WalletType;
  address: string;
}

export interface WalletWithBalance extends Wallet {
  balanceTokensUnit: number | undefined;
}
