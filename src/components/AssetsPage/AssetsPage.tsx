import { Column } from "primereact/column"
import { DataTable } from "primereact/datatable"
import { useEffect, useState } from "react";
import ModalButton from "../ModalButton/ModalButton";
import AddAsset from "./AddAsset/AddAsset";
import AssetsApi from "../../modules/api/controlplane/assetsApi";

export default function AssetsPage() {
  const [policies, setPolicies] = useState([]);

  const getAssets = () => {
    AssetsApi.getAll().then((data) => { setPolicies(data); });
  }

  useEffect(() => {
    getAssets();
  }, []);

  return (
    <>
      <h1>Assets</h1>
      <ModalButton icon="pi pi-plus" label="Add" dialogProps={{header: "Add asset", onHide: () => getAssets()}} dialogChildren={<AddAsset />} style={{ marginBottom: "1em" }}></ModalButton>

      <DataTable value={policies} tableStyle={{ minWidth: '50rem' }}>
        <Column header="Id" body={(rowData) => rowData["@id"]}></Column>
        <Column header="Description" body={(rowData) => rowData["properties"]["description"]}></Column>
      </DataTable>
    </>
  )
}
