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
import PoliciesApi from "../../modules/api/policiesApi";
import { toast } from "sonner";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<any[]>([]);

  useEffect(() => {
    PoliciesApi.getAll()
      .then((data) => {
        setPolicies(data);
      })
      .catch((error) => {
        console.error("Error fetching policies:", error);
        toast.error(`Failed to load policies: ${error.message}`);
      });
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Policies</h1>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Id</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Settings</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {policies.map((policy, index) => (
              <TableRow key={policy["@id"] || index}>
                <TableCell>{policy["@id"]}</TableCell>
                <TableCell>{policy["@type"]}</TableCell>
                <TableCell>
                  <pre className="text-xs overflow-auto max-w-2xl">
                    {JSON.stringify(policy["policy"], null, 2)}
                  </pre>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

