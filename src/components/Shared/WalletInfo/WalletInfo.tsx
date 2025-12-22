import { useEffect, useState } from "react"
import { useAtom } from "jotai";
import { payWalletAtom, updatePayWalletAtom } from "../../../modules/atoms/walletAtom";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";

export default function WalletInfo() {
  const [payWallet] = useAtom(payWalletAtom)
  const [, updatePayWallet] = useAtom(updatePayWalletAtom);
  const [walletDialogVisible, setWalletDialogVisible] = useState(false);

  useEffect(() => {
    updatePayWallet();
  }, []);

  return (
    <>
      {!payWallet && "Wallet unknown"}
      {payWallet && 
        <Button
          title="Click for more information"
          text
          style={{color: "inherit"}}
          onClick={() => {
            setWalletDialogVisible(true);
            updatePayWallet();
          }}
        >
          {payWallet.balanceTokensUnit && <>Balance: {payWallet.balanceTokensUnit} USDC</>}
          {!payWallet.balanceTokensUnit && <>Balance: <i className="pi pi-spin pi-spinner"></i></>}
        </Button>
      }

      <Dialog
        header="Pay wallet information"
        visible={walletDialogVisible}
        onHide={() => setWalletDialogVisible(false)}
      >
        <p>Pay wallet is a wallet DSX Engine connector uses to pay for monetized data.</p>
        {payWallet && (
          <div>
            Network
            <div className="p-inputgroup" style={{marginBottom: "0.5em"}}>
              <InputText value={"base-sepolia"} readOnly />
              <Button
                icon="pi pi-copy"
                onClick={() => {
                  navigator.clipboard.writeText("base-sepolia");
                }}
              />
            </div>

            Wallet address
            <div className="p-inputgroup" style={{marginBottom: "0.5em"}}>
              <InputText value={payWallet.address} readOnly />
              <Button
                icon="pi pi-copy"
                onClick={() => {
                  navigator.clipboard.writeText(payWallet.address);
                }}
              />
            </div>
            
            Balance
            <div className="p-inputgroup">
              <InputText
                value={`${payWallet.balanceTokensUnit ?? "error"} USDC`}
                readOnly
              />
              <Button
                icon="pi pi-copy"
                onClick={() => {
                  navigator.clipboard.writeText(
                    String(payWallet.balanceTokensUnit ?? "Undefined")
                  );
                }}
              />
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
