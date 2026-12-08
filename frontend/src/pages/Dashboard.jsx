import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  CircleDot,
  FolderKanban,
  ListTodo,
  Plus,
  RefreshCw,
  SearchX,
  Sparkles,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import TaskDialog from "@/components/tasks/TaskDialog";
import TaskRow from "@/components/tasks/TaskRow";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { statusById } from "@/data/tasks";
import { cn } from "@/lib/utils";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function StatCard({ label, value, hint, icon: Icon, accent }) {
  return (
    <Card className="flex items-center gap-3 rounded-[10px] border-[#e4e5e8] p-3.5 shadow-none">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px]"
        style={{ backgroundColor: accent.soft, color: accent.text }}
      >
        <Icon className="h-4 w-4" strokeWidth={1.7} />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-medium uppercase tracking-[0.06em] text-[#a0a2a9]">
          {label}
        </p>
        <p className="mt-0.5 text-[20px] font-semibold leading-none tracking-[-0.02em] text-[#25262b]">
          {value}
        </p>
        {hint ? (
          <p className="mt-1 truncate text-[8.5px] text-[#92949b]">{hint}</p>
        ) : null}
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, projects, tasks, search, loading, error, refresh, deleteTask } =
    useWorkspace();
  const [taskDialog, setTaskDialog] = useState({ open: false, task: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const query = search.trim().toLowerCase();

  const visibleTasks = useMemo(() => {
    const order = { in_progress: 0, todo: 1, done: 2 };
    return tasks
      .filter((task) => {
        if (!query) return true;
        return (
          task.title.toLowerCase().includes(query) ||
          (task.project_name || "").toLowerCase().includes(query) ||
          (task.description || "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3))
      .slice(0, 8);
  }, [tasks, query]);

  const visibleProjects = useMemo(() => {
    return projects.filter((project) => {
      if (!query) return true;
      return (
        project.name.toLowerCase().includes(query) ||
        (project.description || "").toLowerCase().includes(query)
      );
    });
  }, [projects, query]);

  const completion = stats.total
    ? Math.round((stats.done / stats.total) * 100)
    : 0;

  const firstName = (user?.name || "there").split(/\s+/)[0];
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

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
        eyebrow={today}
        title={`${greeting()}, ${firstName}`}
        description="Here is where your projects and tasks stand today."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refresh()}
              disabled={loading}
              aria-label="Refresh workspace"
            >
              <RefreshCw
                className={cn("h-3 w-3", loading && "animate-spin")}
                strokeWidth={1.8}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setTaskDialog({ open: true, task: null })}
            >
              <Plus className="h-3 w-3" strokeWidth={2} />
              New task
            </Button>
          </>
        }
      />

      <div className="w-full flex-1 px-4 py-4 sm:px-6">
        {error ? (
          <div
            role="alert"
            className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-[#f3d3d3] bg-[#fdf4f4] px-3 py-2 text-[10px] text-[#b23b3b]"
          >
            <span>{error}</span>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => refresh()}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {loading && tasks.length === 0 ? (
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[78px] animate-pulse rounded-[10px] border border-[#e4e5e8] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total tasks"
              value={stats.total}
              hint={`${projects.length} project${projects.length === 1 ? "" : "s"} in this workspace`}
              icon={ListTodo}
              accent={{
                soft: "#F1EFFD",
                text: "#4F48AE",
              }}
            />
            <StatCard
              label="To do"
              value={stats.todo}
              hint="Waiting to be picked up"
              icon={FolderKanban}
              accent={{
                soft: statusById.todo.soft,
                text: statusById.todo.text,
              }}
            />
            <StatCard
              label="In progress"
              value={stats.in_progress}
              hint="Actively being worked on"
              icon={CircleDot}
              accent={{
                soft: statusById.in_progress.soft,
                text: statusById.in_progress.text,
              }}
            />
            <StatCard
              label="Completed"
              value={stats.done}
              hint={`${completion}% of all tasks done`}
              icon={CheckCircle2}
              accent={{
                soft: statusById.done.soft,
                text: statusById.done.text,
              }}
            />
          </div>
        )}

        {!loading && projects.length === 0 && tasks.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={Sparkles}
              title="Your workspace is ready"
              description="Create your first project, then add tasks to start tracking progress. Everything is saved to your account."
              action={
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <Button asChild size="sm">
                    <Link to="/projects?new=1">
                      <Plus className="h-3 w-3" strokeWidth={2} />
                      Create a project
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setTaskDialog({ open: true, task: null })}
                  >
                    Add a task
                  </Button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <Card className="min-w-0 overflow-hidden rounded-[10px] border-[#e4e5e8] shadow-none">
              <div className="flex items-center justify-between gap-2 border-b border-[#f0f0f1] px-3.5 py-2.5">
                <div>
                  <h2 className="text-[11.5px] font-semibold text-[#25262b]">
                    Focus list
                  </h2>
                  <p className="mt-0.5 text-[9px] text-[#92949b]">
                    In-progress work first, then what is next.
                  </p>
                </div>
                <Link
                  to="/tasks"
                  className="shrink-0 text-[9px] font-medium text-[#6c63d9] transition-colors hover:text-[#4f48ae]"
                >
                  View all
                </Link>
              </div>

              {visibleTasks.length > 0 ? (
                <div>
                  {visibleTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onEdit={(item) =>
                        setTaskDialog({ open: true, task: item })
                      }
                      onDelete={setDeleteTarget}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={SearchX}
                  title={query ? "No matching tasks" : "No tasks yet"}
                  description={
                    query
                      ? "Try a different search term."
                      : "Add your first task to see it here."
                  }
                  className="m-3 min-h-[200px] border-0 bg-[#fafafb]"
                  action={
                    !query ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setTaskDialog({ open: true, task: null })
                        }
                      >
                        <Plus className="h-3 w-3" strokeWidth={2} />
                        New task
                      </Button>
                    ) : null
                  }
                />
              )}
            </Card>

            <div className="min-w-0 space-y-4">
              <Card className="min-w-0 overflow-hidden rounded-[10px] border-[#e4e5e8] shadow-none">
                <div className="flex items-center justify-between gap-2 border-b border-[#f0f0f1] px-3.5 py-2.5">
                  <div>
                    <h2 className="text-[11.5px] font-semibold text-[#25262b]">
                      Projects
                    </h2>
                    <p className="mt-0.5 text-[9px] text-[#92949b]">
                      Progress across your active projects.
                    </p>
                  </div>
                  <Link
                    to="/projects"
                    className="shrink-0 text-[9px] font-medium text-[#6c63d9] transition-colors hover:text-[#4f48ae]"
                  >
                    Manage
                  </Link>
                </div>

                {visibleProjects.length > 0 ? (
                  <div className="space-y-3 px-3.5 py-3">
                    {visibleProjects.slice(0, 5).map((project) => {
                      const percent = project.task_count
                        ? Math.round(
                            (project.done_count / project.task_count) * 100
                          )
                        : 0;
                      return (
                        <Link
                          key={project.id}
                          to={`/projects/${project.id}`}
                          className="block rounded-md transition-opacity hover:opacity-80"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[10.5px] font-medium text-[#3f4147]">
                              {project.name}
                            </span>
                            <span className="shrink-0 text-[8.5px] text-[#92949b]">
                              {project.done_count}/{project.task_count} done
                            </span>
                          </div>
                          <Progress
                            value={percent}
                            className="mt-1.5 h-1 bg-[#f0f0f2]"
                          />
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={FolderKanban}
                    title="No projects yet"
                    description="Group related tasks into a project to track progress."
                    className="m-3 min-h-[170px] border-0 bg-[#fafafb]"
                    action={
                      <Button asChild size="sm">
                        <Link to="/projects?new=1">
                          <Plus className="h-3 w-3" strokeWidth={2} />
                          New project
                        </Link>
                      </Button>
                    }
                  />
                )}
              </Card>

              <Card className="rounded-[10px] border-[#e4e5e8] p-3.5 shadow-none">
                <div className="flex items-center justify-between">
                  <h2 className="text-[11.5px] font-semibold text-[#25262b]">
                    Completion
                  </h2>
                  <span className="text-[8.5px] text-[#92949b]">
                    {stats.done} of {stats.total}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                    <svg
                      viewBox="0 0 36 36"
                      className="h-14 w-14 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="#f0f0f2"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="#6c63d9"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${(completion / 100) * 94.25} 94.25`}
                      />
                    </svg>
                    <span className="absolute text-[11px] font-semibold text-[#25262b]">
                      {completion}%
                    </span>
                  </div>
                  <p className="text-[9.5px] leading-relaxed text-[#92949b]">
                    {stats.total === 0
                      ? "Add tasks to start measuring progress."
                      : completion === 100
                        ? "Everything is complete. Time to plan what is next."
                        : `${stats.todo + stats.in_progress} task${
                            stats.todo + stats.in_progress === 1 ? "" : "s"
                          } still open across your workspace.`}
                  </p>
                </div>
              </Card>
            </div>
          </div>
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
