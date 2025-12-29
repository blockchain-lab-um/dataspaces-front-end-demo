"use client";

import { useState } from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ModalButtonProps extends Omit<ButtonProps, "onClick"> {
  dialogTitle?: string;
  dialogDescription?: string;
  onDialogClose?: () => void;
  dialogChildren: React.ReactNode;
}

export default function ModalButton(props: ModalButtonProps) {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  
  const {dialogTitle, dialogDescription, onDialogClose, dialogChildren, ...buttonProps} = props;

  const handleOpenChange = (open: boolean) => {
    setIsVisible(open);
    if (!open && onDialogClose) {
      onDialogClose();
    }
  };

  return (
    <>
      <Button {...buttonProps} onClick={() => setIsVisible(true)}>
        {props.children}
      </Button>

      <Dialog open={isVisible} onOpenChange={handleOpenChange}>
        <DialogContent>
          {dialogTitle && (
            <DialogHeader>
              <DialogTitle>{dialogTitle}</DialogTitle>
              {dialogDescription && (
                <DialogDescription>{dialogDescription}</DialogDescription>
              )}
            </DialogHeader>
          )}
          {dialogChildren}
        </DialogContent>
      </Dialog>
    </>
  );
}

