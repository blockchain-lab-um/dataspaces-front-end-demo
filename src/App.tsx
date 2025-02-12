import './App.css'
import Navbar from './components/Navbar/Navbar'
import { Route, Routes } from 'react-router-dom'
import PoliciesPage from './components/PoliciesPage/PoliciesPage'
import AssetsPage from './components/AssetsPage/AssetsPage'
import CatalogPage from './components/CatalogPage/CatalogPage'
import ContractNegotiationsPage from './components/ContractNegotiationsPage/ContractNegotiationsPage'

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<><h1>Home</h1><p>This is front end for Dataspaces</p></>} />
        <Route path="/management/policies" element={<PoliciesPage />} />
        <Route path="/management/assets" element={<AssetsPage />} />
        <Route path="/dataspace-catalog" element={<CatalogPage />} />
        <Route path="/contract-negotiations" element={<ContractNegotiationsPage />} />
        <Route path="/*" element={<h2>Page not found</h2>} />
      </Routes>
    </>
  );
}
