import { Button } from "primereact/button"
import { InputText } from "primereact/inputtext"
import { InputTextarea } from "primereact/inputtextarea"
import DataplaneApi from "../../../modules/api/dataplane/dataplaneApi";
import { Toast } from "primereact/toast";
import { useRef, useState } from "react";
import { Tag } from "primereact/tag";
import MonetizationManagementApi from "../../../modules/api/controlplane/monetization/monetizationManagementApi";
import { Inplace, InplaceContent, InplaceDisplay } from "primereact/inplace";

enum DataplaneResponse { SUCCESS, PAYMENT_REQUIRED, ERROR }

export interface DataAccessProps {
    edrsDataAddress: any;
}

export default function DataAccess(props: Readonly<DataAccessProps>) {
  const toast = useRef<Toast>(null);
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  const [isAuthorizePaymentLoading, setIsAuthorizePaymentLoading] = useState<boolean>(false);
  const [paymentRequired, setPaymentRequired] = useState<any | undefined>(undefined);
  const [signedPaymentPayload, setSignedPaymentPayload] = useState<string | undefined>(undefined);

  const endpointUrl = props.edrsDataAddress["endpoint"];
  const authorization = props.edrsDataAddress["authorization"];

  async function getDataFromDataplane(): Promise<{status: DataplaneResponse, data: any}> {
    const response = await DataplaneApi.downloadData(endpointUrl, authorization, "", signedPaymentPayload)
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
  
  async function downloadAssetData() {
    setIsDownloadLoading(true);

    const dataplaneResponse = await getDataFromDataplane();

    switch (dataplaneResponse.status) {
      case DataplaneResponse.ERROR: return;
      case DataplaneResponse.PAYMENT_REQUIRED: {
        setPaymentRequired(dataplaneResponse.data);
        break;
      }
      case DataplaneResponse.SUCCESS: { 
        const assetData = dataplaneResponse.data;
        if (!assetData)
          break;
      
        showDataInNewWindow(assetData);
        break;
      }
      default: console.error("Response type not handled");
    }

    setIsDownloadLoading(false);
  }

  async function authorizePayment() {
    setIsAuthorizePaymentLoading(true);

    const reponse = await MonetizationManagementApi.signPayment(paymentRequired);
    if (reponse.status !== 200) {
      toast.current?.show({
        severity: "error",
        summary: "Error authorizing payment",
        detail: "Could not obtain signed payment payload from monetization management API",
        life: 3000
      });
      setIsAuthorizePaymentLoading(false);
      return;
    }

    const authorizedPayment = await reponse.text();
    setSignedPaymentPayload(authorizedPayment);

    setIsAuthorizePaymentLoading(false);
  }

  return (
    <>
      <Toast ref={toast} />

      <div >
        Link: <br />
        <InputText value={endpointUrl} readOnly variant="filled" />
        <Button icon="pi pi-copy" onClick={() => navigator.clipboard.writeText(endpointUrl)} tooltip="Copy link" />
      </div>
      <div style={{marginTop: "1em"}}>
        Authorization: <br />
        <InputTextarea value={authorization} readOnly variant="filled" rows={1} />
        <Button icon="pi pi-copy" onClick={() => navigator.clipboard.writeText(authorization)} tooltip="Copy token" />
      </div>
      {paymentRequired &&
        <div style={{marginTop: "1em"}}>
          <hr />
          <Tag severity="warning" value="Payment required" /><br />
          <p>
            Price: 
            {paymentRequired?.accepts[0]?.maxAmountRequired * Math.pow(10, -6)} {/* From wei to USDC */}
            {paymentRequired?.accepts[0]?.extra.name}
          </p>
          <Button label="Authorize payment" icon={isAuthorizePaymentLoading ? "pi pi-spin pi-spinner" : "pi pi-money-bill"} disabled={isAuthorizePaymentLoading} onClick={() => {authorizePayment()}} />  
        </div>
      }
      <div style={{marginTop: "1em"}}>
        <Button icon={isDownloadLoading ? "pi pi-spin pi-spinner" : "pi pi-file-export"} label="Download data and view" disabled={isDownloadLoading} onClick={() => {downloadAssetData()}} />
      </div>
    </>
  )
}

function showDataInNewWindow(object: any) {
  const newWindow = window.open();
  if (newWindow) {
    newWindow.document.body.innerText = JSON.stringify(object);
  } else {
    console.error("Failed to open new window");
  }
}
