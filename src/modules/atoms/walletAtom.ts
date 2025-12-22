import { atom } from "jotai";
import { WalletType, WalletWithBalance } from "../interfaces/wallet";
import WalletsApi from "../api/controlplane/registrationExtension/walletsApi";
import WalletBalance from "../api/web3/walletBalance";

export const payWalletAtom = atom<WalletWithBalance | undefined>(undefined);

export const updatePayWalletAtom = atom(
  null,
  async (get, set) => {
    let currentWallet = get(payWalletAtom);
    if (!currentWallet) {
      const wallet = await WalletsApi.getByType(WalletType.MONETIZATION_PAY)
      const walletWithUndefinedBalance: WalletWithBalance = {...wallet, balanceTokensUnit: undefined}
      currentWallet = walletWithUndefinedBalance;
      set(payWalletAtom, walletWithUndefinedBalance);
    }

    const balanceTokens = await WalletBalance.getUsdcBalanceTokens(currentWallet.address);
    const walletWithBalance: WalletWithBalance = {...currentWallet, balanceTokensUnit: balanceTokens}
    set(payWalletAtom, walletWithBalance);
  }
);
