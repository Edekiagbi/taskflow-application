import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-[#25262b]/25 backdrop-blur-[1px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="taskflow-dialog-title"
        className={cn(
          "relative z-10 w-full max-w-[440px] animate-fade-in rounded-[13px] border border-[#e4e5e8] bg-white shadow-shell",
          className
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f0f0f1] px-4 py-3">
          <div className="min-w-0">
            <h2
              id="taskflow-dialog-title"
              className="text-[13px] font-semibold tracking-[-0.01em] text-[#25262b]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-[10px] leading-relaxed text-[#92949b]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#92949b] transition-colors hover:bg-[#f4f4f5] hover:text-[#25262b]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
        <div className="px-4 py-3.5">{children}</div>
      </div>
    </div>,
    document.body
  );
}
