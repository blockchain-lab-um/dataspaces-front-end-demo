import { Column } from "primereact/column"
import { DataTable } from "primereact/datatable"
import { useEffect, useState } from "react";
import PoliciesApi from "../../modules/api/controlplane/policiesApi";
import ShowPolicy from "../Shared/ShowPolicy/ShowPolicy";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState([]);

    useEffect(() => {
        PoliciesApi.getAll().then((data) => {setPolicies(data);});
    }, []);

  return (
    <>
      <h1>Policies</h1>

      <DataTable value={policies} tableStyle={{ minWidth: '50rem' }}>
        <Column header="Id" body={(rowData) => rowData["@id"]}></Column>
        <Column header="Type" body={(rowData) => rowData["@type"]}></Column>
        <Column header="Settings" body={(rowData) => <ShowPolicy policy={rowData["policy"]} />}></Column>
      </DataTable>
    </>
  );
}
