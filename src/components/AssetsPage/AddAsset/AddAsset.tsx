import { useEffect, useRef, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import PoliciesApi from "../../../modules/api/controlplane/policiesApi";
import AssetsApi from "../../../modules/api/controlplane/assetsApi";
import { v4 as uuid } from 'uuid';

export default function AddAsset() {
  const [id, setId] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [baseUrl, setBaseUrl] = useState<string>("");
  const [policies, setPolicies] = useState([]);
  const [selectedAccessPolicy, setSelectedAccessPolicy] = useState(undefined);
  const [selectedContractPolicy, setSelectedContractPolicy] = useState(undefined);

  const toast = useRef<Toast>(null);

  const getAssets = () => {
    PoliciesApi.getAll().then((data) => { setPolicies(data); });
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
        toast.current?.show({
          severity: "error",
          summary: "Error creating asset",
          detail: `Asset with id '${newAsset["@id"]}' already exists.`,
          life: 3000
        });
        console.error(await response.text())
        return undefined;
      }

      toast.current?.show({
        severity: "error",
        summary: "Error creating asset",
        detail: "Error while creating asset.",
        life: 3000
      });
      console.error(await response.text())
      return undefined;
    }
    return await response.json();
  }

  const joinAssetPolicies = async (assetId: string): Promise<any | undefined> => {
    if (!selectedAccessPolicy || !selectedAccessPolicy["@id"]) {
      toast.current?.show({
        severity: "error",
        summary: "Access policy is not selected",
        detail: "Access policy for asset must be selected.",
        life: 3000
      });
      console.error("Access policy for asset must be selected or selected policy does not have '@id'");
      return undefined;
    }

    if (!selectedContractPolicy || !selectedContractPolicy["@id"]) {
      toast.current?.show({
        severity: "error",
        summary: "Contract policy is not selected",
        detail: "Contract policy for asset must be selected.",
        life: 3000
      });
      console.error("Contract policy for asset must be selected or selected policy does not have '@id'");
      return undefined;
    }

    const accessPolicyId = selectedAccessPolicy["@id"];
    const contractPolicyId = selectedContractPolicy["@id"];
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
      toast.current?.show({
        severity: "error",
        summary: "Error adding policies to the asset",
        detail: await response.text(),
        life: 3000
      });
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

    toast.current?.show({
      severity: "success",
      summary: "Success",
      detail: "Asset added successfully!",
      life: 3000
    });

    setId("");
    setDescription("");
    setBaseUrl("");
    setSelectedAccessPolicy(undefined);
    setSelectedContractPolicy(undefined);
  };

  return (
    <>
      <Toast ref={toast} />

      <form onSubmit={handleSubmit}>
        <div className="p-field" style={{ marginTop: "0.5em" }}>
          <label htmlFor="id">ID</label>
          <InputText
            id="id"
            value={id}
            onChange={(e) => setId(e.target.value)}
            required
            placeholder="Enter asset ID"
            style={{ width: "100%" }}
          />
        </div>
        <div className="p-field" style={{ marginTop: "0.5em" }}>
          <label htmlFor="description">Description</label>
          <InputText
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter asset description"
            style={{ width: "100%" }}
          />
        </div>
        <div className="p-field" style={{ marginTop: "0.5em" }}>
          <label htmlFor="baseUrl">Base URL</label>
          <InputText
            id="baseUrl"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            required
            placeholder="Enter asset base URL"
            style={{ width: "100%" }}
          />
        </div>
        <div className="p-field" style={{ marginTop: "0.5em" }}>
          <label htmlFor="accessPolicyDropdown">Access policy</label><br />
          <Dropdown
            id="accessPolicyDropdown"
            value={selectedAccessPolicy}
            onChange={(e: DropdownChangeEvent) => setSelectedAccessPolicy(e.value)}
            options={policies} optionLabel="@id"
            placeholder="Select a policy" required showClear filter style={{ width: "100%" }}
          />
        </div>
        <div className="p-field" style={{ marginTop: "0.5em" }}>
          <label htmlFor="contractPolicyDropdown">Contract policy</label><br />
          <Dropdown
            id="contractPolicyDropdown"
            value={selectedContractPolicy}
            onChange={(e: DropdownChangeEvent) => {setSelectedContractPolicy(e.value);}}
            options={policies} optionLabel="@id"
            placeholder="Select a policy" required showClear filter style={{ width: "100%" }}
          />
        </div>
        <div style={{ textAlign: "center" }}>
          <Button label="Add Asset" icon="pi pi-plus" type="submit" style={{ marginTop: "1em" }} />
        </div>
      </form>
    </>
  );
}
