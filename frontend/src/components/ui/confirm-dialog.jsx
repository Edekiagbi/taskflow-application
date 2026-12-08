import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Delete item",
  description,
  confirmLabel = "Delete",
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={description}
    >
      <div className="flex items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="bg-[#c44545] hover:bg-[#b23b3b] active:bg-[#a03535]"
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          ) : null}
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
