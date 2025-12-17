import { Accordion, AccordionTab } from "primereact/accordion";
import { ScrollPanel } from "primereact/scrollpanel";
import { CSSProperties } from "react";
import PolicyUtil from "../../../modules/utils/policyUtil";

export interface ShowPolicyProps {
  policy: any;
  style?: CSSProperties;
}

export default function ShowPolicy(props: Readonly<ShowPolicyProps>) {
  const monetizationType = PolicyUtil.recognizeMonetizationType(props.policy);
  const monetizationPrice = PolicyUtil.recognizeMonetizationPrice(props.policy);

  return (
    <div style={props.style}>
      <div style={recognizedConstraintsStyle}>
        {PolicyUtil.isEmptyPolicy(props.policy) &&
          <div>This policy is empty: there are no rules or restrictions.</div>
        }
  
        {monetizationType &&
          <div>Policy contains data monetization of type: {monetizationType}.</div>
        }
  
        {monetizationPrice && 
          <div>Policy contains price of data monetization: {Number(monetizationPrice) * Math.pow(10, -6)} USDC.</div>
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