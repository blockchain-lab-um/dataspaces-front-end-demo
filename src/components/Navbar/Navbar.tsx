import { Menubar } from 'primereact/menubar'
import { MenuItem } from 'primereact/menuitem';

const isProvider: boolean = import.meta.env.VITE_IS_PROVIDER && import.meta.env.VITE_IS_PROVIDER.toLowerCase() === "true";

const items: MenuItem[] = [
  {
    label: 'Management',
    icon: 'pi pi-hammer',
    visible: isProvider,
    items: [
      {
        label: 'Policies',
        icon: 'pi pi-exclamation-circle',
        url: '/management/policies'
      },
      {
        label: 'Assets',
        icon: 'pi pi-file-edit',
        url: '/management/assets'
      }
    ]
  },
  {
    label: 'Dataspace catalog',
    icon: 'pi pi-book',
    url: '/dataspace-catalog'
  },
  {
    label: 'Contract negotiations',
    icon: 'pi pi-file-check',
    url: '/contract-negotiations'
  }
];

const connectorType = (
  <span style={{fontSize: "1.2em", marginRight: "1.5em"}}>
    {isProvider && (
      <>
        Provider
      </>
    )}
    {!isProvider && (
      <>
        Consumer
      </>
    )}
  </span>
);

export default function Navbar() {
  return (
    <nav>
      <Menubar model={items} start={connectorType} />
    </nav>
  )
}

