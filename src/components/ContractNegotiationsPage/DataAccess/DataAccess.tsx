import { useRef, useState } from "react";
import { Button } from "primereact/button"
import { Toast } from "primereact/toast";
import PaymentRequiredInformation from "./PaymentRequiredInformation/PaymentRequiredInformation";
import ManualDataAccess from "./ManualDataAccess/ManualDataAccess";
import AccessAssetDataUtils from "../../Utils/AccessAssetDataUtils";
import { Accordion, AccordionTab } from "primereact/accordion";

enum DataplaneResponse { SUCCESS, PAYMENT_REQUIRED, ERROR }

export interface DataAccessProps {
    edrsDataAddress: any;
}

export default function DataAccess(props: Readonly<DataAccessProps>) {
  const toast = useRef<Toast>(null);
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  const [isAuthorizePaymentLoading, setIsAuthorizePaymentLoading] = useState<boolean>(false);
  const [paymentRequired, setPaymentRequired] = useState<any | undefined>(undefined);

  const dataplaneEndpointUrl: string | undefined = props.edrsDataAddress["endpoint"];
  const dataplaneAuthorization: string | undefined = props.edrsDataAddress["authorization"];
  
  async function downloadAssetData(signedPaymentPayload?: string) {
    if (!dataplaneEndpointUrl) {
      toast.current?.show({
        severity: "error",
        summary: "Error trying to download data",
        detail: "Dataplane endpoint url is undefined",
        life: 3000
      });
      return;
    }

    if (!dataplaneAuthorization) {
      toast.current?.show({
        severity: "error",
        summary: "Error trying to download data",
        detail: "Dataplane authorization token is undefined",
        life: 3000
      });
      return;
    }

    const dataplaneResponse = await AccessAssetDataUtils.getDataFromDataplane(toast, dataplaneEndpointUrl, dataplaneAuthorization, signedPaymentPayload);

    switch (dataplaneResponse.status) {
      case DataplaneResponse.ERROR: break;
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
  }

  async function payAndDownloadAssetData() {
    setIsAuthorizePaymentLoading(true);
    const signedPaymentPayload = await AccessAssetDataUtils.authorizePayment(toast, paymentRequired);
    setIsAuthorizePaymentLoading(false);

    setIsDownloadLoading(true);
    await downloadAssetData(signedPaymentPayload);
    setIsDownloadLoading(false);
  }

  return (
    <>
      <Toast ref={toast} />
      
      {paymentRequired &&
        <div>
          <PaymentRequiredInformation x402PaymentRequired={paymentRequired} />
          <Button label="Pay and download data and view" icon={isAuthorizePaymentLoading||isDownloadLoading ? "pi pi-spin pi-spinner" : "pi pi-money-bill"} disabled={isAuthorizePaymentLoading||isDownloadLoading} onClick={() => {payAndDownloadAssetData()}} />
        </div>
      }
      {!paymentRequired &&
        <div style={{marginTop: "1em"}}>
          <Button icon={isDownloadLoading ? "pi pi-spin pi-spinner" : "pi pi-file-export"} label="Download data and view" disabled={isDownloadLoading} onClick={() => {downloadAssetData()}} />
        </div>
      }

      <hr style={{marginTop: "2em"}} />
      <Accordion style={{marginTop: "2em"}}>
        <AccordionTab header="Manual access">
          <ManualDataAccess dataplaneEndpointUrl={dataplaneEndpointUrl} dataplaneAuthorization={dataplaneAuthorization} x402PaymentRequired={paymentRequired} />
        </AccordionTab>
      </Accordion>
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
