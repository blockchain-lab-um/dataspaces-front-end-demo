"use client";

import { useEffect, useState, Fragment } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CatalogApi from "../../modules/api/catalogApi";
import CatalogAssets from "./CatalogAssets.tsx/CatalogAssets";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CatalogPage() {
  const [catalog, setCatalog] = useState<any[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const getCatalog = async () => {
    const response = await CatalogApi.getAll();
    if (response.status < 200 || response.status > 299) {
      console.error(await response.text())
      return undefined;
    }

    const data = await response.json();
    setCatalog(data);
  }

  useEffect(() => {
    getCatalog();
  }, []);

  const toggleRow = (participantId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(participantId)) {
        newSet.delete(participantId);
      } else {
        newSet.add(participantId);
      }
      return newSet;
    });
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Dataspace catalog</h1>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Connector id</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {catalog.map((item, index) => {
              const participantId = item["dspace:participantId"];
              const isExpanded = expandedRows.has(participantId);
              
              return (
                <Fragment key={participantId || index}>
                  <TableRow>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => toggleRow(participantId)}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell>{participantId}</TableCell>
                  </TableRow>
                  {isExpanded && (
                    <TableRow>
                      <TableCell colSpan={2} className="p-4">
                        <div className="ml-4">
                          <CatalogAssets 
                            participantId={participantId} 
                            endpointUrl={item["dcat:service"]?.["dcat:endpointUrl"] || ""} 
                            catalogAssets={item["dcat:dataset"] || []} 
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

