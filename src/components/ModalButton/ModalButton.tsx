import { Button, ButtonProps } from "primereact/button";
import { Dialog, DialogProps } from "primereact/dialog";
import { useState } from "react";

interface ModalButtonProps extends ButtonProps {
  dialogProps: Omit<DialogProps, "onHide"> & { onHide?: () => void };
  dialogChildren: React.ReactNode | undefined;
}

export default function ModalButton(props: ModalButtonProps) {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  
  const {dialogProps, dialogChildren, ...buttonProps} = props;

  return (
    <>
      <Button {...buttonProps} onClick={(e) => {setIsVisible((old) => !old); buttonProps.onClick?.(e);}}>
        {props.children}
      </Button>

      <Dialog header="Dialog" {...props.dialogProps} visible={isVisible} onHide={() => {dialogProps.onHide?.(); setIsVisible(false);}}>
        {props.dialogChildren}
      </Dialog>
    </>
  );
};
