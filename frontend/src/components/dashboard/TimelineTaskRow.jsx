import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import TimelineBar from "./TimelineBar";
import { TASK_COLUMN } from "./timelineConstants";
import { colorTokens } from "@/data/workspace";
import { cn } from "@/lib/utils";

const statusIcon = {
  completed: CheckCircle2,
  "in-progress": CircleDot,
  planned: Circle,
};

export default function TimelineTaskRow({ task, index }) {
  const token = colorTokens[task.color] || colorTokens.purple;
  const StatusIcon = statusIcon[task.status] || CircleDot;

  return (
    <div
      className={cn(
        "group grid h-5 items-stretch border-b border-[#f1f1f2] transition-colors duration-150 last:border-b-0",
        index % 2 === 0 ? "bg-white" : "bg-[#fafafb]",
        "hover:bg-[#f7f6fe]"
      )}
      style={{ gridTemplateColumns: `${TASK_COLUMN}px 1fr` }}
    >
      <div className="sticky left-0 z-[4] flex min-w-0 items-center gap-1.5 border-r border-[#f0f0f1] bg-inherit px-2">
        <StatusIcon
          className="h-[11px] w-[11px] shrink-0"
          style={{
            color: task.status === "completed" ? "#32C75A" : token.text,
          }}
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span className="truncate text-[10px] text-[#3f4147] transition-colors group-hover:text-[#25262b]">
          {task.title}
        </span>
      </div>
      <div className="relative min-w-0 flex-1">
        <div
          className="pointer-events-none absolute inset-0 grid grid-cols-8"
          aria-hidden="true"
        >
          {Array.from({ length: 8 }).map((_, column) => (
            <div
              key={column}
              className={cn(
                "border-l",
                column === 0
                  ? "border-transparent"
                  : column % 2 === 0
                    ? "border-[#ececef]"
                    : "border-[#f6f6f7]"
              )}
            />
          ))}
        </div>
        <TimelineBar task={task} />
      </div>
    </div>
  );
}
