import { controlPlaneRegistrationApiUrl, defaultRequestHeaders } from "../../apiVariables";
import Wallet, { WalletType } from "../../../interfaces/wallet";

const walletsUrl = controlPlaneRegistrationApiUrl + "/wallets";

export default class WalletsApi {
  public static async getAll(): Promise<Wallet[]> {
    const result = await fetch(walletsUrl, {
      method: "GET",
      headers: defaultRequestHeaders
    });
    
    if (result.status<200 || result.status>299) {
      throw new Error("Failed to fetch");
    }

    return await result.json() as Wallet[];
  }

  public static async getByType(walletType: WalletType): Promise<Wallet> {
    const url = `${walletsUrl}/type/${walletType}`;
    const result = await fetch(url, {
      method: "GET",
      headers: defaultRequestHeaders
    });

    if (!result.ok) {
      throw new Error(`Failed to fetch ${url}. Status code: ${result.status}`);
    }

    return await result.json() as Wallet;
  }
}
