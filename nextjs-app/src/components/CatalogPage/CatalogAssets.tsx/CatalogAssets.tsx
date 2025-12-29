"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ContractNegotiationsApi from "../../../modules/api/contractNegotiationsApi";
import { toast } from "sonner";
import { FileCheck } from "lucide-react";

export interface CatalogAssetsProps {
  participantId: string;
  endpointUrl: string;
  catalogAssets: any[];
}

export default function CatalogAssets(props: CatalogAssetsProps) {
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
      toast.error("Error negotiating contract: Error while negotiating contract.");
      console.error(await response.text())
      return undefined;
    }

    toast.success("Contract negotiated successfully.");
  }

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Assets provided by connector</h3>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Id</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {props.catalogAssets.map((asset, index) => (
              <TableRow key={asset["@id"] || index}>
                <TableCell>{asset["@id"]}</TableCell>
                <TableCell>{asset["description"] || ""}</TableCell>
                <TableCell>
                  <Button 
                    size="sm" 
                    className="gap-2"
                    onClick={() => negotiateContract(asset)}
                  >
                    <FileCheck className="h-4 w-4" />
                    Negotiate
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

