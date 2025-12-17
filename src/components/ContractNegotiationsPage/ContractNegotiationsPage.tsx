import { Column } from "primereact/column"
import { DataTable } from "primereact/datatable"
import { useEffect, useRef, useState } from "react";
import ContractNegotiationsApi from "../../modules/api/controlplane/contractNegotiationsApi";
import ContractAgreementsApi from "../../modules/api/controlplane/contractAgreementsApi";
import { Button } from "primereact/button";
import TransferApi from "../../modules/api/controlplane/transferApi";
import { Toast } from "primereact/toast";
import EdrsApi from "../../modules/api/controlplane/edrsApi";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import DataAccess from "./DataAccess/DataAccess";

const getResponseData = async (response: Response): Promise<any | undefined> => {
  if (response.status < 200 || response.status > 299) {
    console.error(await response.text())
    return undefined;
  }
  return await response.json();
}

export default function ContractNegotiationsPage() {
  const [negotiationsWithAssetId, setNegotiationsWithAssetId] = useState([]);
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});

  const toast = useRef<Toast>(null);

  const getNegotiationsWithAssetId = async () => {
    const negotiations = await getResponseData(await ContractNegotiationsApi.getAll());
    const agreements = await getResponseData(await ContractAgreementsApi.getAll());
    if (!negotiations || !agreements) {
      return;
    }

    const negotiationsWithAddedAssetId = negotiations.map((negotiation: any) => {
      const correspondingAgreement = agreements.find((agreement: any) => (agreement["@id"] === negotiation["contractAgreementId"]));

      if (!correspondingAgreement) {
        negotiation["assetId"] = "";
        return negotiation;
      }

      negotiation["assetId"] = correspondingAgreement["assetId"];
      return negotiation;
    });

    setNegotiationsWithAssetId(negotiationsWithAddedAssetId);
  }

  useEffect(() => {
    getNegotiationsWithAssetId();
  }, []);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const isTransferOnline = async (transferProcessId: string): Promise<boolean> => {
    const response = await TransferApi.getById(transferProcessId);
    if (response.status < 200 || response.status > 299) {
      //console.error(await response.text())
      return false;
    }
    const data = await response.json();
    if (data["state"].toLowerCase() === "started")
      return true;

    return false;
  }

  const initiateTransfer = async (negotiationWithAssetId: any): Promise<any | undefined> => {
    const assetId = negotiationWithAssetId["assetId"];
    const counterPartyAddress = negotiationWithAssetId["counterPartyAddress"];
    const counterPartyId = negotiationWithAssetId["counterPartyId"];
    const contractAgreementId = negotiationWithAssetId["contractAgreementId"];

    const newTransfer = {
      "@context": {
        "odrl": "http://www.w3.org/ns/odrl/2/"
      },
      "assetId": assetId,
      "counterPartyAddress": counterPartyAddress,
      "connectorId": counterPartyId,
      "contractId": contractAgreementId,
      "dataDestination": {
        "type": "HttpProxy"
      },
      "protocol": "dataspace-protocol-http",
      "transferType": "HttpData-PULL"
    };

    const response = await TransferApi.initiateTransfer(newTransfer);
    if (response.status < 200 || response.status > 299) {
      toast.current?.show({
        severity: "error",
        summary: "Error initiating transfer",
        detail: "Error while initiating transfer.",
        life: 3000
      });
      console.error(await response.text())
      return undefined;
    }

    const data = await response.json();
    if (!data?.["@id"]) {
      console.error("API response was OK, but data is undefined or '@id' is missing")
      return undefined;
    }

    let isTransferProcessOnline: boolean = false;
    for (let i = 0; i < 6; i++) {
      console.log("Waiting for transfer proccess to start..."); //!
      if (await isTransferOnline(data["@id"])) {
        isTransferProcessOnline = true;
        await sleep(2000);
        break;
      }
      await sleep(1000);
    }

    if (!isTransferProcessOnline) {
      console.error("Transfer process was not online (cached) in time. Timeout.")
      return undefined;
    }

    return data;
  }

  const getEdrDataAddress = async (initiatedTransfer: any): Promise<any | undefined> => {
    const transferProcessId = initiatedTransfer["@id"];
    const response = await EdrsApi.getEdrDataAddress(transferProcessId);
    if (response.status < 200 || response.status > 299) {
      toast.current?.show({
        severity: "error",
        summary: "Error getting EDR data address",
        detail: "Error while getting EDR data address.",
        life: 3000
      });
      console.error(await response.text())
      return undefined;
    }
    return await response.json();
  }

  const assetDataAccessDialog = (edrsDataAddress: any) => {
    confirmDialog({
      header: 'Data access information',
      message: (
        <DataAccess edrsDataAddress={edrsDataAddress} />
      ),
      blockScroll: true,
      acceptLabel: "Ok",
      rejectLabel: "Close",
    });
  };

  const getAssetDataAccess = async (negotiationWithAssetId: any) => {
    const initiatedTransfer = await initiateTransfer(negotiationWithAssetId);
    if (!initiatedTransfer)
      return;

    const edrsDataAddress = await getEdrDataAddress(initiatedTransfer);
    if (!edrsDataAddress)
      return;

    assetDataAccessDialog(edrsDataAddress);
  }

  function setRowButtonLoading(id: string, loading: boolean) {
    setNegotiationsWithAssetId(prev =>
      (prev as any).map((row: {[x: string]: string}) => row["@id"]===id ? {...row, _loading: loading} : row)
    );
  };

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />

      <h1>Contract negotiations</h1>
      <DataTable value={negotiationsWithAssetId} dataKey="@id" sortMode="multiple" tableStyle={{ minWidth: '50rem' }}>
        <Column header="Id" field="@id" sortable filter />
        <Column header="State" field="state" sortable filter />
        <Column header="Asset id" field="assetId" sortable filter />
        <Column header="Actions"
          body={(rowData) => {
            const isLoading = rowData._loading === true;

            return (
              <Button label={"Get data"} size="small" style={{ maxHeight: "2.5em" }}
                icon={isLoading ? "pi pi-spin pi-spinner" : "pi pi-download"}
                disabled={isLoading}
                onClick={async () => {
                  const negotiationId = rowData["@id"];
                  setRowButtonLoading(negotiationId, true);
                  
                  await getAssetDataAccess(rowData);
                  setRowButtonLoading(negotiationId, false);
                }}
              />
            );
          }}
        />
      </DataTable>
    </>
  );
}
