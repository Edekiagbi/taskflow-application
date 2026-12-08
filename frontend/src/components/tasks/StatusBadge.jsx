import { statusById } from "@/data/tasks";
import { cn } from "@/lib/utils";

export default function StatusBadge({ status, className, showDot = true }) {
  const meta = statusById[status] || statusById.todo;

  return (
    <span
      className={cn(
        "inline-flex h-[18px] items-center gap-1 rounded-full border px-1.5 text-[8.5px] font-medium leading-none",
        className
      )}
      style={{
        borderColor: `${meta.color}80`,
        backgroundColor: meta.soft,
        color: meta.text,
      }}
    >
      {showDot ? (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: meta.fill }}
          aria-hidden="true"
        />
      ) : null}
      {meta.label}
    </span>
  );
}
