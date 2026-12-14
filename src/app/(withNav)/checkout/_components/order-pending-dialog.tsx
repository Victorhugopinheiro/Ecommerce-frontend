import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

type OrderPendingDialogProps = {
  open: boolean;
  title: string;
};

export function OrderPendingDialog({ open, title }: OrderPendingDialogProps) {
  return (
    <Dialog
      open={open}
      disablePointerDismissal
      onOpenChange={(nextOpen, details) => {
        if (!nextOpen) details.cancel();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-xs">
        <DialogHeader className="items-center text-center">
          <Spinner className="size-6" aria-label={title} />
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Aguarde um instante. Não feche esta página.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
