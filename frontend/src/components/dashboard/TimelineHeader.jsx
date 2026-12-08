import { useState } from "react";
import { CalendarDays, Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { dateRangePresets, project } from "@/data/workspace";
import { cn } from "@/lib/utils";
import TeamAvatars from "./TeamAvatars";

export default function TimelineHeader({
  phase,
  range,
  onRangeChange,
  taskCount,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
      <div className="flex items-center gap-2">
        <h2
          id={`${phase.id}-heading`}
          className="text-[12px] font-semibold tracking-[-0.01em] text-[#25262b]"
        >
          {phase.name}
        </h2>
        <span className="hidden text-[9px] text-[#b3b5bb] sm:inline">
          {taskCount} tasks
        </span>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Change timeline date range"
            className="inline-flex h-6 max-w-[280px] items-center gap-1 rounded-md border border-[#e4e5e8] bg-white px-1.5 text-[9px] text-[#5c5f66] shadow-[0_1px_1px_rgba(0,0,0,0.02)] transition-colors duration-150 hover:border-[#d8d9dd] hover:bg-[#f7f7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            <CalendarDays
              className="h-[11px] w-[11px] shrink-0 text-[#a0a2a9]"
              strokeWidth={1.8}
            />
            <span className="truncate">{range}</span>
            <ChevronDown
              className="h-[9px] w-[9px] shrink-0 text-[#a0a2a9]"
              strokeWidth={2}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[268px] p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f3f1fd] text-[#6c63d9]">
              <CalendarDays className="h-3 w-3" strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-[10.5px] font-semibold text-[#25262b]">
                Timeline range
              </p>
              <p className="text-[9px] text-[#92949b]">
                Choose the window shown on this phase
              </p>
            </div>
          </div>

          <div className="mt-2.5 rounded-md border border-[#e4e5e8] bg-[#fafafb] px-2 py-1.5">
            <p className="text-[8.5px] uppercase tracking-[0.08em] text-[#a0a2a9]">
              Current range
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-[#3f4147]">
              {range}
            </p>
          </div>

          <div className="mt-2.5 space-y-0.5">
            {dateRangePresets.map((preset) => {
              const active = preset.value === range;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onRangeChange(preset.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[10px] transition-colors duration-150",
                    active
                      ? "bg-[#f3f1fd] font-medium text-[#4f48ae]"
                      : "text-[#5c5f66] hover:bg-[#f6f6f7] hover:text-[#25262b]"
                  )}
                >
                  {preset.label}
                  {active ? (
                    <Check className="h-3 w-3" strokeWidth={2.4} />
                  ) : null}
                </button>
              );
            })}
          </div>

          <p className="mt-2 border-t border-[#f0f0f1] pt-2 text-[8.5px] text-[#a0a2a9]">
            Visible viewport: {project.viewport}
          </p>
        </PopoverContent>
      </Popover>

      <div className="ml-auto flex items-center gap-2">
        <TeamAvatars memberIds={phase.team} />
      </div>
    </div>
  );
}
