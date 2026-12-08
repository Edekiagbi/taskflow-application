import { cn } from "@/lib/utils";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex min-h-[240px] flex-col items-center justify-center rounded-[10px] border border-dashed border-[#e4e5e8] bg-white px-6 py-10 text-center",
        className
      )}
    >
      {Icon ? (
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e5e8] bg-[#fafafb] text-[#92949b] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <Icon className="h-4 w-4" strokeWidth={1.6} />
        </span>
      ) : null}
      <p className="mt-2.5 text-[11.5px] font-semibold text-[#25262b]">
        {title}
      </p>
      {description ? (
        <p className="mt-1 max-w-[330px] text-[10px] leading-relaxed text-[#92949b]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-3.5">{action}</div> : null}
    </div>
  );
}
