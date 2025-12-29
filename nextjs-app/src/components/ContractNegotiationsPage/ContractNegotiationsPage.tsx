"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Download, Loader2, Copy, FileDown } from "lucide-react";
import ContractNegotiationsApi from "../../modules/api/contractNegotiationsApi";
import ContractAgreementsApi from "../../modules/api/contractAgreementsApi";
import TransferApi from "../../modules/api/transferApi";
import EdrsApi from "../../modules/api/edrsApi";
import DataplaneApi from "../../modules/api/dataplaneApi";

const getResponseData = async (response: Response): Promise<any | undefined> => {
  if (response.status < 200 || response.status > 299) {
    console.error(await response.text())
    return undefined;
  }
  return await response.json();
}

export default function ContractNegotiationsPage() {
  const [negotiationsWithAssetId, setNegotiationsWithAssetId] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [edrsDataAddress, setEdrsDataAddress] = useState<any>(null);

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
      toast.error("Error initiating transfer: Error while initiating transfer.");
      console.error(await response.text())
      return undefined;
    }

    const data = await response.json();
    if (!data || !data["@id"]) {
      console.error("API response was OK, but data is undefined or '@id' is missing")
      return undefined;
    }

    let isTransferProcessOnline: boolean = false;
    for (let i = 0; i < 6; i++) {
      console.log("Waiting");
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
      toast.error("Error getting EDR data address: Error while getting EDR data address.");
      console.error(await response.text())
      return undefined;
    }
    return await response.json();
  }

  const getDataFromDataplane = async (edrsDataAddress: any): Promise<any | undefined> => {
    const endpointUrl = edrsDataAddress["endpoint"];
    const authorization = edrsDataAddress["authorization"];

    const response = await DataplaneApi.downloadData(endpointUrl, authorization)
    if (response.status < 200 || response.status > 299) {
      toast.error("Error downloading data: Error downloading data from dataplane of other connector.");
      console.error(await response.text())
      return undefined;
    }
    return await response.json();
  }

  function showDataInNewWindow(text: string) {
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.body.innerText = text;
    } else {
      console.error("Failed to open new window");
    }
  }

  const downloadAssetData = async (edrsDataAddress: any) => {
    const assetData = await getDataFromDataplane(edrsDataAddress);
    if (!assetData)
      return;

    showDataInNewWindow(assetData);
  }

  const assetDataAccessDialog = (edrsDataAddress: any) => {
    setEdrsDataAddress(edrsDataAddress);
    setDialogOpen(true);
  }

  const getAssetDataAccess = async (negotiationWithAssetId: any) => {
    const initiatedTransfer = await initiateTransfer(negotiationWithAssetId);
    if (!initiatedTransfer)
      return;

    const edrsDataAddress = await getEdrDataAddress(initiatedTransfer);
    if (!edrsDataAddress)
      return;

    assetDataAccessDialog(edrsDataAddress);
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Contract negotiations</h1>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Id</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Asset id</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {negotiationsWithAssetId.map((negotiation, index) => {
              const isLoading = loadingStates[negotiation["@id"]] || false;

              return (
                <TableRow key={negotiation["@id"] || index}>
                  <TableCell>{negotiation["@id"]}</TableCell>
                  <TableCell>{negotiation["state"]}</TableCell>
                  <TableCell>{negotiation["assetId"]}</TableCell>
                  <TableCell>
                    <Button 
                      size="sm" 
                      className="gap-2"
                      disabled={isLoading}
                      onClick={async () => {
                        const rowId = negotiation["@id"];
                        setLoadingStates((prev) => ({ ...prev, [rowId]: true }));

                        await getAssetDataAccess(negotiation);
                        setLoadingStates((prev) => ({ ...prev, [rowId]: false }));
                      }}
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Get data
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Data access information</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Link:</label>
                  <div className="flex gap-2">
                    <Input value={edrsDataAddress?.endpoint || ""} readOnly className="flex-1" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(edrsDataAddress?.endpoint || "")}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Authorization:</label>
                  <div className="flex gap-2">
                    <Input value={edrsDataAddress?.authorization || ""} readOnly className="flex-1" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(edrsDataAddress?.authorization || "")}
                      className="gap-2"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
            <AlertDialogAction
              onClick={() => {
                if (edrsDataAddress) {
                  downloadAssetData(edrsDataAddress);
                }
              }}
              className="gap-2"
            >
              <FileDown className="h-4 w-4" />
              Download data and view
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

