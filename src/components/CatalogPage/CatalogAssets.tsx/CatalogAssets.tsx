import { useRef } from "react";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import ContractNegotiationsApi from "../../../modules/api/controlplane/contractNegotiationsApi";
import { Toast } from "primereact/toast";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import ShowPolicy from "../../Shared/ShowPolicy/ShowPolicy";

export interface CatalogConnectorAssetsProps {
  participantId: string;
  endpointUrl: string;
  assets: any[];
}

export default function CatalogConnectorAssets(props: Readonly<CatalogConnectorAssetsProps>) {
  const toast = useRef<Toast>(null);

  const agreeWithPolicy = (assetId: string, policy: any): Promise<boolean> => {
    return new Promise((resolve) => {
      confirmDialog({
        header: "Contract policy",
        message: (
          <div>
            <p style={{marginBottom: "2em"}}><strong>Do you agree with the policy of asset with id <em>{assetId}</em>?</strong></p>
            <ShowPolicy policy={policy} />
          </div>
        ),
        blockScroll: true,
        acceptLabel: "I agree",
        acceptIcon: "pi pi-check",
        rejectLabel: "I do not agree",
        rejectIcon: "pi pi-times",
        accept: () => resolve(true),
        reject: () => resolve(false),
        onHide: () => resolve(false)
      });
    });
  }
  
  const negotiateContract = async (asset: any) => {
    const assetId = asset["@id"]
    let policy;

    if (Array.isArray(asset["odrl:hasPolicy"])) {
      if (asset["odrl:hasPolicy"].length === 1) {
        policy = asset["odrl:hasPolicy"][0];
      }
      else {
        toast.current?.show({
          severity: "error",
          summary: "Error negotiating contract",
          detail: `Asset ${assetId} has multiple policies bound to it. Currently supported only: 1 bound policy for asset.`,
          life: 3000
        });
        return;
      }
    }
    else {
      policy = asset["odrl:hasPolicy"];
    }

    if (!await agreeWithPolicy(assetId, policy))
      return;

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
        "odrl:permission": policy["odrl:permission"],
        "odrl:prohibition": policy["odrl:prohibition"],
        "odrl:obligation": policy["odrl:obligation"],
        "target": assetId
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
      return;
    }

    toast.current?.show({
      severity: "success",
      summary: "Success",
      detail: "Contract negotiated successfully. You can find it in Contract negotiations tab.",
      life: 3000
    });
  }

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />
      
      <h3>Assets provided by connector</h3>
      <DataTable value={props.assets} sortMode="multiple" stripedRows>
        <Column header="Id" field="@id" sortable filter />
        <Column header="Description" field="description" sortable filter />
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
