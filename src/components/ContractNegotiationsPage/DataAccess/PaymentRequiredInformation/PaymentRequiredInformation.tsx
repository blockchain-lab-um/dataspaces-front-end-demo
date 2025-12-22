import { Tag } from "primereact/tag";
import { CSSProperties, useState } from "react";
import { usdcDecimals } from "../../../../modules/api/web3/walletBalance";

interface PaymentRequiredInformationProps {
  x402PaymentRequired?: any;
  style?: CSSProperties;
}

export default function PaymentRequiredInformation(props: Readonly<PaymentRequiredInformationProps>) {
  const [price] = useState<string>(props.x402PaymentRequired?.accepts[0]?.maxAmountRequired ? (props.x402PaymentRequired.accepts[0]?.maxAmountRequired / Math.pow(10, usdcDecimals)).toString() : "unknown");
  const [currency] = useState<string>(props.x402PaymentRequired?.accepts[0]?.extra?.name || "unknown");

  return (
    <div style={props.style}>
      <Tag severity="warning" value="Payment required" />
      <p>
        Price: <strong>{price} {currency}</strong>
      </p>
    </div>
  );
}
