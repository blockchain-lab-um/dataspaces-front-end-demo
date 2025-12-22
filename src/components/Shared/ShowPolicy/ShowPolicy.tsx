import { Accordion, AccordionTab } from "primereact/accordion";
import { ScrollPanel } from "primereact/scrollpanel";
import { CSSProperties } from "react";
import PolicyUtils from "../../../modules/utils/policyUtils";
import { usdcDecimals } from "../../../modules/api/web3/walletBalance";

export interface ShowPolicyProps {
  policy: any | undefined;
  style?: CSSProperties;
}

export default function ShowPolicy(props: Readonly<ShowPolicyProps>) {
  const monetizationType = PolicyUtils.recognizeMonetizationType(props.policy);
  const monetizationPrice = PolicyUtils.recognizeMonetizationPrice(props.policy);

  return (
    <div style={props.style}>
      <div style={recognizedConstraintsStyle}>
        {props.policy && PolicyUtils.isEmptyPolicy(props.policy) &&
          <div>Policy contains no rules or restrictions.</div>
        }
  
        {monetizationType &&
          <div>Data monetization type: {monetizationType}.</div>
        }
  
        {monetizationPrice && 
          <div>Data monetization price: {Number(monetizationPrice) / Math.pow(10, usdcDecimals)} USDC.</div>
        }
      </div>

      <Accordion>
        <AccordionTab header="Full policy" style={{maxHeight: "50vh"}}>
          <ScrollPanel style={{maxHeight: "50vh"}}>
            <pre>{JSON.stringify(props.policy, null, 2)}</pre>
          </ScrollPanel>
        </AccordionTab>
      </Accordion>
    </div>
  );
}

const recognizedConstraintsStyle: CSSProperties = {
  marginTop: "0.5em",
  marginBottom: "0.5em",
  lineHeight: 1.5
}