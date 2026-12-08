import {
  CheckCircle2,
  Circle,
  CircleDot,
  Pencil,
  Trash2,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { useWorkspace } from "@/context/WorkspaceContext";
import { formatDate, isOverdue, statusById } from "@/data/tasks";
import { cn } from "@/lib/utils";

const statusIcon = {
  todo: Circle,
  in_progress: CircleDot,
  done: CheckCircle2,
};

const nextStatus = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

export default function TaskRow({
  task,
  showProject = true,
  onEdit,
  onDelete,
}) {
  const { updateTask } = useWorkspace();
  const meta = statusById[task.status] || statusById.todo;
  const Icon = statusIcon[task.status] || CircleDot;
  const overdue = isOverdue(task);

  async function cycleStatus() {
    const status = nextStatus[task.status] || "todo";
    try {
      await updateTask(task.id, {
        title: task.title,
        description: task.description || "",
        status,
        project_id: task.project_id || null,
        due_date: task.due_date || null,
      });
    } catch {
      // Keep the current state when the update cannot be saved.
    }
  }

  return (
    <div className="group flex items-center gap-2.5 border-b border-[#f1f1f2] px-3 py-2 transition-colors last:border-b-0 hover:bg-[#fafafb]">
      <button
        type="button"
        onClick={cycleStatus}
        aria-label={`Move ${task.title} to ${
          statusById[nextStatus[task.status]]?.label || "next status"
        }`}
        title="Cycle status"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[#f0f0f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        <Icon
          className="h-[13px] w-[13px]"
          style={{ color: task.status === "done" ? "#32C75A" : meta.text }}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-[11px] font-medium text-[#25262b]",
            task.status === "done" && "text-[#92949b] line-through"
          )}
        >
          {task.title}
        </p>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[8.5px] text-[#a0a2a9]">
          {showProject ? (
            <>
              <span className="truncate">{task.project_name || "No project"}</span>
              <span className="text-[#d7d8dd]" aria-hidden="true">
                ·
              </span>
            </>
          ) : null}
          <span className={overdue ? "font-medium text-[#b23b3b]" : undefined}>
            {overdue ? "Overdue · " : ""}
            {formatDate(task.due_date)}
          </span>
        </div>
      </div>

      <StatusBadge status={task.status} className="hidden sm:inline-flex" />

      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button
          type="button"
          onClick={() => onEdit?.(task)}
          aria-label={`Edit ${task.title}`}
          className="flex h-5 w-5 items-center justify-center rounded text-[#a0a2a9] transition-colors hover:bg-[#f0f0f2] hover:text-[#25262b]"
        >
          <Pencil className="h-3 w-3" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(task)}
          aria-label={`Delete ${task.title}`}
          className="flex h-5 w-5 items-center justify-center rounded text-[#a0a2a9] transition-colors hover:bg-[#fdf1f1] hover:text-[#b23b3b]"
        >
          <Trash2 className="h-3 w-3" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
