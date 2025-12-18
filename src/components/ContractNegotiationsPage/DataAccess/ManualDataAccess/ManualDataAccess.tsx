import { CSSProperties, useRef, useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import AccessAssetDataUtils from "../../../Utils/AccessAssetDataUtils";
import { Toast } from "primereact/toast";

interface ManualDataAccessProps {
  dataplaneEndpointUrl: string | undefined;
  dataplaneAuthorization: string | undefined;
  x402PaymentRequired: any | undefined;
  style?: CSSProperties;
}

export default function ManualDataAccess(props: Readonly<ManualDataAccessProps>) {
  const toast = useRef<Toast>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [signedPaymentPayload, setSignedPaymentPayload] = useState<string | undefined>(undefined);

  async function authorizePayment() {
    setIsLoading(true);
    setSignedPaymentPayload(await AccessAssetDataUtils.authorizePayment(toast, props.x402PaymentRequired));
    setIsLoading(false);
  }

  return (
    <>
      <Toast ref={toast} />

      <div>
        <strong>How to manually access asset data:</strong>
        <ol>
          {props.x402PaymentRequired && <li>Authorize payment to get payment token</li>}
          <li>
            <ul>
              <li>Make a HTTP GET request with the provided URL and</li>
              <li>use <em>Authorization</em> header with the provided authorization token {props.x402PaymentRequired && "and"}</li>
              {props.x402PaymentRequired && <li>use <em>X-PAYMENT</em> header with the provided payment token</li>}
            </ul>
          </li>
          <li>Send HTTP request</li>
        </ol>
      </div>

      <div style={{ marginTop: "1em" }}>
        URL: <br />
        <InputText value={props.dataplaneEndpointUrl} readOnly variant="filled" />
        <Button icon="pi pi-copy" onClick={() => navigator.clipboard.writeText(props.dataplaneEndpointUrl || "Undefined")} tooltip="Copy URL" />
      </div>
      <div style={{ marginTop: "1em" }}>
        Authorization token: <br />
        <InputTextarea value={props.dataplaneAuthorization} readOnly variant="filled" rows={1} />
        <Button icon="pi pi-copy" onClick={() => navigator.clipboard.writeText(props.dataplaneAuthorization || "Undefined")} tooltip="Copy authorization token" />
      </div>

      {props.x402PaymentRequired &&
        <div style={{ marginTop: "1em" }}>
          Payment token: <br />
          <InputTextarea value={signedPaymentPayload} readOnly variant="filled" rows={1} invalid={!signedPaymentPayload} />
          <Button icon="pi pi-copy" onClick={() => navigator.clipboard.writeText(signedPaymentPayload || "Undefined")} tooltip="Copy payment token" />
          {props.x402PaymentRequired &&
            <Button 
              label="Authorize payment" 
              icon={isLoading ? "pi pi-spin pi-spinner" : "pi pi-key"} 
              disabled={isLoading} 
              onClick={() => authorizePayment()}
              style={{marginLeft: "0.5em"}}
            />
          }
        </div>
      }
    </>
  );
}
