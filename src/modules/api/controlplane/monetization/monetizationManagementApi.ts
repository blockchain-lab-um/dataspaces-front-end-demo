import { controlPlaneApiAuthHeader, controlPlaneMonetizationManagementAuthKey, controlPlaneMonetizationManagementUrl } from "../../apiVariables";

export default class MonetizationManagementApi {
    public static async signPayment(paymentRequired: any) {
        const result = await fetch(controlPlaneMonetizationManagementUrl + "/x402/sign", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            [controlPlaneApiAuthHeader]: controlPlaneMonetizationManagementAuthKey
          },
          body: JSON.stringify(paymentRequired)
        });
        return result;
      }
}