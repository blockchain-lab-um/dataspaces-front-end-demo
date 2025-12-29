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
import ModalButton from "../ModalButton/ModalButton";
import AddAsset from "./AddAsset/AddAsset";
import AssetsApi from "../../modules/api/assetsApi";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function AssetsPage() {
  const [assets, setAssets] = useState<any[]>([]);

  const getAssets = () => {
    AssetsApi.getAll()
      .then((data) => {
        setAssets(data);
      })
      .catch((error) => {
        console.error("Error fetching assets:", error);
        toast.error(`Failed to load assets: ${error.message}`);
      });
  }

  useEffect(() => {
    getAssets();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Assets</h1>
      <ModalButton 
        dialogTitle="Add asset" 
        onDialogClose={() => getAssets()}
        dialogChildren={<AddAsset />}
        className="mb-4 gap-2"
      >
        <Plus className="h-4 w-4" />
        Add
      </ModalButton>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Id</TableHead>
              <TableHead>Description</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.map((asset, index) => (
              <TableRow key={asset["@id"] || index}>
                <TableCell>{asset["@id"]}</TableCell>
                <TableCell>{asset["properties"]?.["description"] || ""}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

