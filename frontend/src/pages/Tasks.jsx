import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ListTodo, Plus, Search, SearchX, X } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import TaskDialog from "@/components/tasks/TaskDialog";
import TaskRow from "@/components/tasks/TaskRow";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useWorkspace } from "@/context/WorkspaceContext";
import { taskStatuses } from "@/data/tasks";
import { cn } from "@/lib/utils";

const statusOrder = { in_progress: 0, todo: 1, done: 2 };

export default function Tasks() {
  const {
    tasks,
    projects,
    stats,
    search,
    setSearch,
    loading,
    deleteTask,
  } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [taskDialog, setTaskDialog] = useState({ open: false, task: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setTaskDialog({ open: true, task: null });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const query = search.trim().toLowerCase();

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (statusFilter !== "all" && task.status !== statusFilter) return false;
        if (
          projectFilter !== "all" &&
          String(task.project_id || "") !== projectFilter
        ) {
          return false;
        }
        if (!query) return true;
        return (
          task.title.toLowerCase().includes(query) ||
          (task.description || "").toLowerCase().includes(query) ||
          (task.project_name || "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const byStatus = (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3);
        if (byStatus !== 0) return byStatus;
        if (a.due_date && b.due_date) {
          return new Date(a.due_date) - new Date(b.due_date);
        }
        if (a.due_date) return -1;
        if (b.due_date) return 1;
        return b.id - a.id;
      });
  }, [tasks, statusFilter, projectFilter, query]);

  const tabs = [
    { id: "all", label: "All", count: stats.total },
    ...taskStatuses.map((status) => ({
      id: status.id,
      label: status.label,
      count: stats[status.id] || 0,
      color: status.fill,
    })),
  ];

  const filtersActive =
    statusFilter !== "all" || projectFilter !== "all" || search.length > 0;

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex min-h-full w-full min-w-0 flex-col">
      <PageHeader
        eyebrow="Workspace"
        title="Tasks"
        description="Search, filter and update everything on your plate."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => setTaskDialog({ open: true, task: null })}
          >
            <Plus className="h-3 w-3" strokeWidth={2} />
            New task
          </Button>
        }
      >
        <div className="flex w-full flex-wrap items-center gap-2">
          <div className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[7px] border border-[#e4e5e8] bg-[#f6f6f7] p-[2px] taskflow-scroll">
            {tabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={active}
                  className={cn(
                    "h-[24px] shrink-0 rounded-[5px] border px-2 text-[9.5px] transition-colors duration-150",
                    active
                      ? "border-[#e4e5e8] bg-white font-medium text-[#25262b] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                      : "border-transparent text-[#7b7d84] hover:text-[#25262b]"
                  )}
                >
                  {tab.color ? (
                    <span
                      className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle"
                      style={{ backgroundColor: tab.color }}
                      aria-hidden="true"
                    />
                  ) : null}
                  {tab.label}
                  <span className="ml-1 text-[8.5px] text-[#a0a2a9]">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:ml-auto sm:w-[190px]">
            <Search
              className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a4a6ad]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className={cn(
                "h-7 pl-7 text-[10px]",
                search ? "pr-6" : "pr-2"
              )}
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-sm text-[#a0a2a9] transition-colors hover:bg-[#efeff1] hover:text-[#5c5f66]"
              >
                <X className="h-2.5 w-2.5" strokeWidth={2.2} />
              </button>
            ) : null}
          </div>

          <Select
            value={projectFilter}
            onChange={(event) => setProjectFilter(event.target.value)}
            aria-label="Filter by project"
            className="h-7 w-full text-[10px] sm:w-[170px]"
          >
            <option value="all">All projects</option>
            <option value="">No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>

          {filtersActive ? (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => {
                setStatusFilter("all");
                setProjectFilter("all");
                setSearch("");
              }}
            >
              <X className="h-2.5 w-2.5" strokeWidth={2.2} />
              Clear
            </Button>
          ) : null}
        </div>
      </PageHeader>

      <div className="w-full flex-1 px-4 py-4 sm:px-6">
        {loading && tasks.length === 0 ? (
          <div className="space-y-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className="h-10 animate-pulse rounded-md border border-[#e4e5e8] bg-white"
              />
            ))}
          </div>
        ) : visibleTasks.length > 0 ? (
          <Card className="overflow-hidden rounded-[10px] border-[#e4e5e8] shadow-none">
            <div className="flex items-center justify-between gap-3 border-b border-[#f0f0f1] bg-[#fbfbfc] px-3 py-2">
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.08em] text-[#a0a2a9]">
                {visibleTasks.length} task{visibleTasks.length === 1 ? "" : "s"}
              </span>
              <span className="hidden text-[8.5px] text-[#a0a2a9] sm:inline">
                Click the status icon to move a task forward
              </span>
            </div>
            <div>
              {visibleTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onEdit={(item) => setTaskDialog({ open: true, task: item })}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={query || filtersActive ? SearchX : ListTodo}
            title={
              query || filtersActive ? "No tasks match these filters" : "No tasks yet"
            }
            description={
              query || filtersActive
                ? "Try a different search, status or project."
                : "Create your first task and start tracking progress across projects."
            }
            action={
              query || filtersActive ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setStatusFilter("all");
                    setProjectFilter("all");
                    setSearch("");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setTaskDialog({ open: true, task: null })}
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  Create your first task
                </Button>
              )
            }
          />
        )}
      </div>

      <TaskDialog
        open={taskDialog.open}
        task={taskDialog.task}
        onClose={() => setTaskDialog({ open: false, task: null })}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete task"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently deleted.`
            : undefined
        }
      />
    </div>
  );
}
