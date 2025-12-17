import { Column } from "primereact/column"
import { DataTable, DataTableExpandedRows } from "primereact/datatable"
import { useEffect, useState } from "react";
import CatalogApi from "../../modules/api/controlplane/catalogApi";
import CatalogConnectorAssets from "./CatalogAssets.tsx/CatalogAssets";

export default function CatalogPage() {
  const [catalog, setCatalog] = useState([]);
  const [expandedRows, setExpandedRows] = useState<DataTableExpandedRows | undefined>(undefined);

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

  const rowExpansionTemplate = (catalog: any) => {
    return (
      <div style={{marginLeft: "0.5em"}}>
        <CatalogConnectorAssets participantId={catalog["dspace:participantId"]} endpointUrl={catalog["dcat:service"]["dcat:endpointUrl"] ?? catalog["dcat:service"]["dcat:endpointURL"]} assets={catalog["dcat:dataset"]} />
      </div>
    );
  }

  return (
    <>
      <h1>Dataspace catalog</h1>
      <DataTable value={catalog} 
        dataKey="dspace:participantId" expandedRows={expandedRows}
        rowExpansionTemplate={(e) => rowExpansionTemplate(e)} onRowToggle={(e) => setExpandedRows(e.data as DataTableExpandedRows)}
        sortField="connectorId" sortOrder={1} tableStyle={{ minWidth: '50rem' }} stripedRows
      >
        <Column expander={true} style={{ maxWidth: '1rem' }} />
        <Column header="Connector id" body={(rowData) => rowData["dspace:participantId"]} field="connectorId" sortable filter />
      </DataTable>
    </>
  )
}
