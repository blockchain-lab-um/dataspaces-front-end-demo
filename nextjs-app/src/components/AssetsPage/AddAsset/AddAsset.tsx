"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import PoliciesApi from "../../../modules/api/policiesApi";
import AssetsApi from "../../../modules/api/assetsApi";
import { v4 as uuid } from 'uuid';

export default function AddAsset() {
  const [id, setId] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [baseUrl, setBaseUrl] = useState<string>("");
  const [policies, setPolicies] = useState<any[]>([]);
  const [selectedAccessPolicy, setSelectedAccessPolicy] = useState<string>("");
  const [selectedContractPolicy, setSelectedContractPolicy] = useState<string>("");

  const getAssets = () => {
    PoliciesApi.getAll()
      .then((data) => {
        setPolicies(data);
      })
      .catch((error) => {
        console.error("Error fetching policies:", error);
        toast.error(`Failed to load policies: ${error.message}`);
      });
  }

  useEffect(() => {
    getAssets();
  }, []);

  const createAsset = async (): Promise<any | undefined> => {
    const newAsset = {
      "@context": {},
      "@id": id,
      "@type": "Asset",
      "properties": {
        "description": description
      },
      "dataAddress": {
        "@type": "DataAddress",
        "type": "HttpData",
        "baseUrl": baseUrl,
        "proxyPath": "true",
        "proxyQueryParams": "true"
      }
    }

    const response = await AssetsApi.create(newAsset);
    if (response.status < 200 || response.status > 299) {
      if(response.status === 409) {
        toast.error(`Error creating asset: Asset with id '${newAsset["@id"]}' already exists.`);
        console.error(await response.text())
        return undefined;
      }

      toast.error("Error creating asset: Error while creating asset.");
      console.error(await response.text())
      return undefined;
    }
    return await response.json();
  }

  const joinAssetPolicies = async (assetId: string): Promise<any | undefined> => {
    if (!selectedAccessPolicy) {
      toast.error("Access policy is not selected: Access policy for asset must be selected.");
      console.error("Access policy for asset must be selected or selected policy does not have '@id'");
      return undefined;
    }

    if (!selectedContractPolicy) {
      toast.error("Contract policy is not selected: Contract policy for asset must be selected.");
      console.error("Contract policy for asset must be selected or selected policy does not have '@id'");
      return undefined;
    }

    const accessPolicy = policies.find(p => p["@id"] === selectedAccessPolicy);
    const contractPolicy = policies.find(p => p["@id"] === selectedContractPolicy);

    if (!accessPolicy || !accessPolicy["@id"]) {
      toast.error("Access policy is not selected: Access policy for asset must be selected.");
      return undefined;
    }

    if (!contractPolicy || !contractPolicy["@id"]) {
      toast.error("Contract policy is not selected: Contract policy for asset must be selected.");
      return undefined;
    }

    const accessPolicyId = accessPolicy["@id"];
    const contractPolicyId = contractPolicy["@id"];
    const contractDefinition = {
      "@context": {},
      "@id": uuid(),
      "@type": "ContractDefinition",
      "accessPolicyId": accessPolicyId,
      "contractPolicyId": contractPolicyId,
      "assetsSelector": {
        "@type": "CriterionDto",
        "operandLeft": "https://w3id.org/edc/v0.0.1/ns/id",
        "operator": "=",
        "operandRight": assetId
      }
    };

    const response = await AssetsApi.createContractDefinition(contractDefinition);
    if (response.status < 200 || response.status > 299) {
      toast.error(`Error adding policies to the asset: ${await response.text()}`);
      console.error("Error while adding policies to the asset");
      return undefined;
    }
    return await response.json();
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const createdAsset = await createAsset();
    if (!createdAsset || !createdAsset["@id"]) {
      console.error("Created asset response is undefined or does not have '@id'")
      return;
    }

    const joinedAssetPolicy = await joinAssetPolicies(createdAsset["@id"]);
    if (!joinedAssetPolicy || !createdAsset["@id"]) {
      console.error("Joined asset with policy response is undefined or does not have '@id'")
      return;
    }

    toast.success("Asset added successfully!");

    setId("");
    setDescription("");
    setBaseUrl("");
    setSelectedAccessPolicy("");
    setSelectedContractPolicy("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="id" className="text-sm font-medium">ID</label>
        <Input
          id="id"
          value={id}
          onChange={(e) => setId(e.target.value)}
          required
          placeholder="Enter asset ID"
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">Description</label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter asset description"
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="baseUrl" className="text-sm font-medium">Base URL</label>
        <Input
          id="baseUrl"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          required
          placeholder="Enter asset base URL"
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="accessPolicyDropdown" className="text-sm font-medium">Access policy</label>
        <Select value={selectedAccessPolicy} onValueChange={setSelectedAccessPolicy} required>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a policy" />
          </SelectTrigger>
          <SelectContent>
            {policies.map((policy) => (
              <SelectItem key={policy["@id"]} value={policy["@id"]}>
                {policy["@id"]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <label htmlFor="contractPolicyDropdown" className="text-sm font-medium">Contract policy</label>
        <Select value={selectedContractPolicy} onValueChange={setSelectedContractPolicy} required>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a policy" />
          </SelectTrigger>
          <SelectContent>
            {policies.map((policy) => (
              <SelectItem key={policy["@id"]} value={policy["@id"]}>
                {policy["@id"]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-center">
        <Button type="submit" className="gap-2 mt-4">
          <Plus className="h-4 w-4" />
          Add Asset
        </Button>
      </div>
    </form>
  );
}

