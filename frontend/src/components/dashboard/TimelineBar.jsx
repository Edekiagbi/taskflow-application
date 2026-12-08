import { Check } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { colorTokens } from "@/data/workspace";
import { cn } from "@/lib/utils";

export default function TimelineBar({ task, className }) {
  const token = colorTokens[task.color] || colorTokens.purple;
  const width = Math.max(task.end - task.start, 2);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${task.title}, ${task.dates}, ${task.progress}% complete`}
          className={cn(
            "absolute top-1/2 z-[2] h-[10px] -translate-y-1/2 overflow-hidden rounded-[2.5px] transition-[filter,box-shadow] duration-150 hover:brightness-[0.97] hover:shadow-[0_0_0_1px_rgba(37,38,43,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-1",
            className
          )}
          style={{
            left: `${task.start}%`,
            width: `${width}%`,
            backgroundColor: token.base,
          }}
        >
          <span
            className="absolute inset-y-0 left-0"
            style={{
              width: `${task.progress}%`,
              backgroundColor: token.fill,
            }}
          />
          {task.progress > 0 && task.progress < 100 ? (
            <span
              className="absolute inset-y-0 w-px bg-white/55"
              style={{ left: `${task.progress}%` }}
            />
          ) : null}
          {task.progress >= 100 && width > 11 ? (
            <span className="absolute right-[3px] top-1/2 -translate-y-1/2 text-white/90">
              <Check className="h-[6px] w-[6px]" strokeWidth={3.2} />
            </span>
          ) : null}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[230px] px-2.5 py-1.5">
        <p className="font-medium">{task.title}</p>
        <p className="mt-0.5 text-white/65">{task.dates}</p>
        <div className="mt-1.5 flex items-center gap-1.5 text-white/80">
          <span className="inline-block h-[3px] w-12 overflow-hidden rounded-full bg-white/20">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${task.progress}%`,
                backgroundColor: token.base,
              }}
            />
          </span>
          <span>
            {task.progress}% complete · {token.label}
          </span>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
