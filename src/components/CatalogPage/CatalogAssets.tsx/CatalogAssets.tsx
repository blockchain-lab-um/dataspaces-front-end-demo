import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import ContractNegotiationsApi from "../../../modules/api/contractNegotiationsApi";
import { useRef } from "react";
import { Toast } from "primereact/toast";

export interface CatalogAssetsProps {
  participantId: string;
  endpointUrl: string;
  catalogAssets: any[];
}

export default function CatalogAssets(props: Readonly<CatalogAssetsProps>) {
  const toast = useRef<Toast>(null);
  
  const negotiateContract = async (asset: any) => {
    const negotiation = {
      "@context": {
        "@vocab": "https://w3id.org/edc/v0.0.1/ns/"
      },
      "@type": "https://w3id.org/edc/v0.0.1/ns/ContractRequest",
      "counterPartyAddress": props.endpointUrl,
      "counterPartyId": props.participantId,
      "protocol": "dataspace-protocol-http",
      "policy": {
        "@context": "http://www.w3.org/ns/odrl.jsonld",
        "@type": "http://www.w3.org/ns/odrl/2/Offer",
        "@id": asset["odrl:hasPolicy"]["@id"],
        "assigner": props.participantId,
        "permission": [],
        "prohibition": [],
        "odrl:obligation": [],
        "target": asset["@id"]
      },
      "callbackAddresses": []
    }

    const response = await ContractNegotiationsApi.initiateContractNegotiations(negotiation);
    if (response.status < 200 || response.status > 299) {
      toast.current?.show({
        severity: "error",
        summary: "Error negotiating contract",
        detail: "Error while negotiating contract.",
        life: 3000
      });
      console.error(await response.text())
      return undefined;
    }

    toast.current?.show({
      severity: "success",
      summary: "Success",
      detail: "Contract negotiated successfully. You can find it in Contract Negotiations tab.",
      life: 3000
    });
  }

  return (
    <>
      <Toast ref={toast} />
      
      <h3>Assets provided by connector</h3>
      <DataTable value={props.catalogAssets} sortMode="multiple" stripedRows>
        <Column header="Id" body={(rowData) => rowData["@id"]} sortable filter />
        <Column header="Description" body={(rowData) => rowData["description"]} sortable filter />
        <Column header="Actions"
          body={(rowData) => {
            return (
              <Button icon="pi pi-file-check" label="Negotiate" size="small" style={{ maxHeight: "2.5em" }} onClick={() => negotiateContract(rowData)} />
            );
          }}
        />
      </DataTable>
    </>
  )
}
