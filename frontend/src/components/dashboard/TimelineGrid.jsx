import { months } from "@/data/workspace";
import { cn } from "@/lib/utils";
import { ROW_HEIGHT, TASK_COLUMN } from "./timelineConstants";
import TimelineTaskRow from "./TimelineTaskRow";

function DependencyConnector({ from, to, fromIndex, toIndex, color }) {
  const y1 = fromIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
  const y2 = toIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
  const top = Math.min(y1, y2);
  const height = Math.max(Math.abs(y2 - y1), 1);
  const offset = 6;
  const goesRight = to.start >= from.end;

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <span
        className="absolute h-px"
        style={{
          left: `${from.end}%`,
          top: y1,
          width: offset,
          backgroundColor: color,
        }}
      />
      <span
        className="absolute w-px"
        style={{
          left: `calc(${from.end}% + ${offset}px)`,
          top,
          height,
          backgroundColor: color,
        }}
      />
      {goesRight ? (
        <span
          className="absolute h-px"
          style={{
            left: `calc(${from.end}% + ${offset}px)`,
            top: y2,
            width: `calc(${to.start - from.end}% - ${offset}px)`,
            backgroundColor: color,
          }}
        />
      ) : (
        <span
          className="absolute h-px"
          style={{
            left: `${to.start}%`,
            top: y2,
            width: `calc(${from.end - to.start}% + ${offset}px)`,
            backgroundColor: color,
          }}
        />
      )}
      <span
        className="absolute h-[3px] w-[3px] rounded-full"
        style={{
          left: `calc(${to.start}% - 1px)`,
          top: y2 - 1,
          backgroundColor: color,
        }}
      />
      <span
        className="absolute h-[3px] w-[3px] rounded-full"
        style={{
          left: `calc(${from.end}% - 1px)`,
          top: y1 - 1,
          backgroundColor: color,
        }}
      />
    </div>
  );
}

export default function TimelineGrid({ tasks, dependencies = [] }) {
  const indexById = new Map(tasks.map((task, index) => [task.id, index]));
  const visibleDependencies = dependencies.filter(
    (dependency) =>
      indexById.has(dependency.from) && indexById.has(dependency.to)
  );

  return (
    <div className="min-w-[760px]">
      <div
        className="grid h-6 items-stretch border-b border-[#ececef] bg-[#fbfbfc]"
        style={{ gridTemplateColumns: `${TASK_COLUMN}px 1fr` }}
      >
        <div className="sticky left-0 z-[5] flex min-w-0 items-center border-r border-[#ececef] bg-[#fbfbfc] px-2 text-[8.5px] font-semibold uppercase tracking-[0.09em] text-[#a0a2a9]">
          Task
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-4">
          {months.map((month, index) => (
            <div
              key={month}
              className={cn(
                "flex items-center border-l border-[#ececef] px-2 text-[9px] font-medium text-[#8b8d94]",
                index === 0 && "border-l-0"
              )}
            >
              {month}
            </div>
          ))}
        </div>
      </div>

      <div className="relative">
        {tasks.map((task, index) => (
          <TimelineTaskRow key={task.id} task={task} index={index} />
        ))}

        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[3]"
          style={{ left: TASK_COLUMN }}
        >
          {visibleDependencies.map((dependency) => (
            <DependencyConnector
              key={`${dependency.from}-${dependency.to}`}
              from={tasks[indexById.get(dependency.from)]}
              to={tasks[indexById.get(dependency.to)]}
              fromIndex={indexById.get(dependency.from)}
              toIndex={indexById.get(dependency.to)}
              color={dependency.color}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
