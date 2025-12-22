import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button"
import { Toast } from "primereact/toast";
import PaymentRequiredInformation from "./PaymentRequiredInformation/PaymentRequiredInformation";
import ManualDataAccess from "./ManualDataAccess/ManualDataAccess";
import AccessAssetDataUtils from "../../Utils/AccessAssetDataUtils";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Inplace, InplaceDisplay, InplaceContent } from "primereact/inplace";
import { useAtom } from "jotai";
import { updatePayWalletAtom } from "../../../modules/atoms/walletAtom";
import DataplaneApi from "../../../modules/api/dataplane/dataplaneApi";

enum DataplaneResponse { SUCCESS, PAYMENT_REQUIRED, ERROR }

export interface DataAccessProps {
  edrsDataAddress: any;
  shouldFetchDataOnInit?: boolean;
}

const transactionViewerWebsiteBaseUrl = "https://sepolia.basescan.org/tx/";

export default function DataAccess(props: Readonly<DataAccessProps>) {
  const [, updatePayWallet] = useAtom(updatePayWalletAtom);
  const [isFetchingOnInitLoading, setIsFetchingOnInitLoading] = useState<boolean>(false);
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  const [isAuthorizePaymentLoading, setIsAuthorizePaymentLoading] = useState<boolean>(false);
  const [paymentRequired, setPaymentRequired] = useState<any | undefined>(undefined);
  const [lastPaymentReceipt, setLastPaymentReceipt] = useState<any | undefined>(undefined);
  
  const toast = useRef<Toast>(null);
  const hasAlreadyStartedFetchingDataOnInit = useRef<boolean>(false);
  const dataplaneEndpointUrl: string | undefined = props.edrsDataAddress["endpoint"];
  const dataplaneAuthorization: string | undefined = props.edrsDataAddress["authorization"];

  useEffect(() => {
    fetchDataOnInit();
  }, []);

  const fetchDataOnInit = async () => {
    if (!props.shouldFetchDataOnInit || hasAlreadyStartedFetchingDataOnInit.current)
      return;

    hasAlreadyStartedFetchingDataOnInit.current = true;
    setIsFetchingOnInitLoading(true);
    await downloadAssetData();
    setIsFetchingOnInitLoading(false);
  }
  
  const downloadAssetData = async (signedPaymentPayload?: string) => {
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
        if (!props.shouldFetchDataOnInit)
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
                          <div style={{textAlign: "left"}}>{dataplaneResponse.data["error"]}</div>
                      </InplaceContent>
                  </Inplace>
                </div>
              </>
            ),
            life: 3000
          });

        setPaymentRequired(dataplaneResponse.data);
        break;
      }
      case DataplaneResponse.SUCCESS: { 
        const assetData = dataplaneResponse.data;
        if (!assetData)
          break;
      
        showDataInNewWindow(assetData);
        const paymentReceiptHeaderValue = dataplaneResponse.headers.get(DataplaneApi.X_PAYMENT_RESPONSE_HEADER_NAME);
        const lastPaymentReceiptObj = extractXPaymentResponseFromHeader(paymentReceiptHeaderValue);
        setLastPaymentReceipt(lastPaymentReceiptObj);
        break;
      }
      default: console.error("Response type not handled");
    }
  }

  const showDataInNewWindow = (object: any) => {
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.body.innerText = JSON.stringify(object);
    } else {
      console.error("Failed to open in a new tab");
      toast.current?.show({
        severity: "error",
        summary: "Could not show asset data",
        detail: "Asset data downloaded successfully but failed to show the data in a new tab.",
        life: 3000
      });
    }
  }

  const extractXPaymentResponseFromHeader = (paymentReceiptHeaderValue: string | null): any | undefined => {
    if (!paymentReceiptHeaderValue)
      return undefined;

    const paymentReceiptJson = decodeBase64(paymentReceiptHeaderValue);
    return JSON.parse(paymentReceiptJson);
  }

  const payAndDownloadAssetData = async () => {
    setIsAuthorizePaymentLoading(true);
    const signedPaymentPayload = await AccessAssetDataUtils.authorizePayment(toast, paymentRequired);
    setIsAuthorizePaymentLoading(false);

    setIsDownloadLoading(true);
    await downloadAssetData(signedPaymentPayload);
    setIsDownloadLoading(false);

    // Waits for smart contract to be updated before updating wallet balance
    await new Promise((resolve) => setTimeout(resolve, 2000));
    updatePayWallet();
  }

  return (
    <>
      <Toast ref={toast} />
      
      {isFetchingOnInitLoading && <p style={{marginBottom: "2em"}}><i className="pi pi-spin pi-spinner" /> Fetching additional information...</p>}

      {paymentRequired && <PaymentRequiredInformation x402PaymentRequired={paymentRequired} style={{marginBottom: "2em"}} />}

      <Accordion activeIndex={0}>
        <AccordionTab header="Direct access">
          {paymentRequired &&
            <div>
              <Button 
                label="Pay and download data and view" 
                icon={isAuthorizePaymentLoading||isDownloadLoading ? "pi pi-spin pi-spinner" : "pi pi-money-bill"} 
                disabled={isAuthorizePaymentLoading||isDownloadLoading} onClick={() => {payAndDownloadAssetData()}}
              />
              {lastPaymentReceipt?.["transaction"] &&
                <div style={{marginTop: "1em"}}>
                  <a href={transactionViewerWebsiteBaseUrl + lastPaymentReceipt["transaction"]}
                    key={lastPaymentReceipt["transaction"]}
                    target="_blank"
                    rel="noopener noreferrer"
                  ><i className="pi pi-external-link" /> View payment transaction details</a>
                </div>
              }
            </div>
          }
          {!paymentRequired && <Button icon={isDownloadLoading ? "pi pi-spin pi-spinner" : "pi pi-file-export"} label="Download data and view" disabled={isDownloadLoading} onClick={() => {downloadAssetData()}} />}
        </AccordionTab>
        <AccordionTab header="Manual access">
          <ManualDataAccess dataplaneEndpointUrl={dataplaneEndpointUrl} dataplaneAuthorization={dataplaneAuthorization} x402PaymentRequired={paymentRequired} />
        </AccordionTab>
      </Accordion>
    </>
  )
}

function decodeBase64(base64: string): string {
  return decodeURIComponent(
    Array.from(atob(base64), c =>
      `%${c.codePointAt(0)!.toString(16).padStart(2, "0")}`
    ).join("")
  );
}
