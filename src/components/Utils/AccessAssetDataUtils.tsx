import { Toast } from "primereact/toast"
import { RefObject } from "react"
import DataplaneApi from "../../modules/api/dataplane/dataplaneApi"
import { Inplace, InplaceContent, InplaceDisplay } from "primereact/inplace"
import MonetizationManagementApi from "../../modules/api/controlplane/monetization/monetizationManagementApi"

export enum DataplaneResponse { SUCCESS, PAYMENT_REQUIRED, ERROR }

export default class AccessAssetDataUtils {
  public static async getDataFromDataplane(toast: RefObject<Toast | null>, dataplaneEndpointUrl: string, dataplaneAuthorization: string, x402SignedPaymentPayload?: string): Promise<{status: DataplaneResponse, data: any}> {
    const response = await DataplaneApi.downloadData(dataplaneEndpointUrl, dataplaneAuthorization, "", x402SignedPaymentPayload)
    if (response.status === 402) {
      const result = {status: DataplaneResponse.PAYMENT_REQUIRED, data: await response.json()}
      toast.current?.show({
        severity: "warn",
        summary: "Payment required",
        detail: (
          <>
            <p>Payment is required for data access.</p>
            <div style={{textAlign: "center"}}>
              <Inplace>
                  <InplaceDisplay>Details</InplaceDisplay>
                  <InplaceContent>
                      <div style={{textAlign: "left"}}>{result.data.error}</div>
                  </InplaceContent>
              </Inplace>
            </div>
          </>
        ),
        life: 3000
      });
      return result;
    }

    if (response.status < 200 || response.status > 299) {
      toast.current?.show({
        severity: "error",
        summary: "Error downloading data",
        detail: "Error downloading data from dataplane of other connector.",
        life: 3000
      });
      console.error(await response.text());
      return {status: DataplaneResponse.ERROR, data: undefined};
    }

    return {status: DataplaneResponse.SUCCESS, data: await response.json()};
  }

  public static async authorizePayment(toast: RefObject<Toast | null>, x402PaymentRequired: any): Promise<string | undefined> {
    const reponse = await MonetizationManagementApi.signPayment(x402PaymentRequired);
    if (reponse.status !== 200) {
      toast.current?.show({
        severity: "error",
        summary: "Error authorizing payment",
        detail: "Could not obtain signed payment payload from monetization management API",
        life: 3000
      });
      
      return undefined;
    }

    const signedPaymentPayload = await reponse.text();
    return signedPaymentPayload;
  }
}
