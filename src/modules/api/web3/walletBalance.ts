import Web3, { AbiItem } from "web3";

const rpc = "https://sepolia.base.org"; // TODO: Do not use hardcoded base-sepolia RPC
const usdcAddress = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"; // TODO: Do not use hardcoded USDC smart contract address
const erc20Abi: AbiItem[] = [ // TODO: Do not use hardcoded USDC smart contract ABI
  {
    constant: true,
    inputs: [{ name: "owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    type: "function",
  },
];

const web3 = new Web3(rpc);
const usdcContract = new web3.eth.Contract(erc20Abi, usdcAddress);

export default class WalletBalance {
  public static async getUsdcBalanceTokens(walletAddress: string): Promise<number> {
  if (!walletAddress) 
    throw new Error("Wallet address is required");

  const balanceBaseUnit = await usdcContract.methods.balanceOf(walletAddress).call();
  const balance = Number(balanceBaseUnit) / Math.pow(10, usdcDecimals);
  return balance;
}

public static async getUsdcDecimals(): Promise<number> {
    return Number(await usdcContract.methods.decimals().call());
  }
}

export const usdcDecimals = await WalletBalance.getUsdcDecimals();
