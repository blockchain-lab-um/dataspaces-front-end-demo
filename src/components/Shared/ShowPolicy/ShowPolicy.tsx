import { Accordion, AccordionTab } from "primereact/accordion";
import { ScrollPanel } from "primereact/scrollpanel";
import { CSSProperties } from "react";
import PolicyUtil from "../../../modules/utils/policyUtils";

export interface ShowPolicyProps {
  policy: any | undefined;
  style?: CSSProperties;
}

export default function ShowPolicy(props: Readonly<ShowPolicyProps>) {
  const monetizationType = PolicyUtil.recognizeMonetizationType(props.policy);
  const monetizationPrice = PolicyUtil.recognizeMonetizationPrice(props.policy);

  return (
    <div style={props.style}>
      <div style={recognizedConstraintsStyle}>
        {props.policy && PolicyUtil.isEmptyPolicy(props.policy) &&
          <div>No rules or restrictions.</div>
        }
  
        {monetizationType &&
          <div>Data monetization type: {monetizationType}.</div>
        }
  
        {monetizationPrice && 
          <div>Data monetization price: {Number(monetizationPrice) * Math.pow(10, -6)} USDC.</div>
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