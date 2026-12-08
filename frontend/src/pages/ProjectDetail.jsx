import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderKanban,
  Pencil,
  Plus,
  SearchX,
  Trash2,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import ProjectDialog from "@/components/projects/ProjectDialog";
import TaskDialog from "@/components/tasks/TaskDialog";
import TaskRow from "@/components/tasks/TaskRow";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useWorkspace } from "@/context/WorkspaceContext";
import { statusById } from "@/data/tasks";

const sectionOrder = ["in_progress", "todo", "done"];

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects, tasks, search, loading, deleteProject, deleteTask } =
    useWorkspace();
  const [projectDialog, setProjectDialog] = useState(false);
  const [taskDialog, setTaskDialog] = useState({ open: false, task: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmProjectDelete, setConfirmProjectDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);

  const project = projects.find(
    (item) => String(item.id) === String(projectId)
  );

  const allProjectTasks = useMemo(
    () => tasks.filter((task) => String(task.project_id) === String(projectId)),
    [tasks, projectId]
  );

  const projectTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return allProjectTasks;
    return allProjectTasks.filter(
      (task) =>
        task.title.toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query)
    );
  }, [allProjectTasks, search]);

  const groups = sectionOrder.map((statusId) => ({
    ...statusById[statusId],
    tasks: projectTasks
      .filter((task) => task.status === statusId)
      .sort((a, b) => {
        if (a.due_date && b.due_date) {
          return new Date(a.due_date) - new Date(b.due_date);
        }
        if (a.due_date) return -1;
        if (b.due_date) return 1;
        return b.id - a.id;
      }),
  }));

  const total = allProjectTasks.length;
  const done = allProjectTasks.filter((task) => task.status === "done").length;
  const inProgress = allProjectTasks.filter(
    (task) => task.status === "in_progress"
  ).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  async function confirmDeleteTask() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  async function confirmDeleteProject() {
    setDeletingProject(true);
    try {
      await deleteProject(project.id);
      navigate("/projects");
    } finally {
      setDeletingProject(false);
    }
  }

  if (loading && !project) {
    return (
      <div className="flex min-h-full w-full flex-col">
        <div className="h-[72px] border-b border-[#ececef] bg-white" />
        <div className="space-y-3 px-4 py-4 sm:px-6">
          <div className="h-16 animate-pulse rounded-[10px] border border-[#e4e5e8] bg-white" />
          <div className="h-40 animate-pulse rounded-[10px] border border-[#e4e5e8] bg-white" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-full w-full flex-col">
        <PageHeader
          eyebrow="Projects"
          title="Project not found"
          description="This project may have been deleted."
        />
        <div className="px-4 py-4 sm:px-6">
          <EmptyState
            icon={FolderKanban}
            title="This project is not available"
            description="Return to your project list to pick another project."
            action={
              <Button asChild size="sm">
                <Link to="/projects">
                  <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                  Back to projects
                </Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full w-full min-w-0 flex-col">
      <PageHeader
        eyebrow="Project"
        title={project.name}
        description={project.description || "No description yet."}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/projects">
                <ArrowLeft className="h-3 w-3" strokeWidth={1.8} />
                <span className="hidden sm:inline">Projects</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setProjectDialog(true)}
            >
              <Pencil className="h-3 w-3" strokeWidth={1.8} />
              <span className="hidden sm:inline">Edit</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-[#b23b3b] hover:bg-[#fdf4f4]"
              onClick={() => setConfirmProjectDelete(true)}
              aria-label="Delete project"
            >
              <Trash2 className="h-3 w-3" strokeWidth={1.8} />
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
      >
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex min-w-[180px] flex-1 items-center gap-2">
            <span className="text-[9px] text-[#92949b]">Progress</span>
            <Progress value={percent} className="h-1.5 max-w-[260px] bg-[#f0f0f2]" />
            <span className="text-[9px] font-medium text-[#5c5f66]">
              {percent}%
            </span>
          </div>
          <div className="flex items-center gap-3 text-[9px] text-[#92949b]">
            <span>
              <span className="font-medium text-[#25262b]">{total}</span> tasks
            </span>
            <span>
              <span className="font-medium text-[#4f48ae]">{inProgress}</span>{" "}
              in progress
            </span>
            <span>
              <span className="font-medium text-[#237a3d]">{done}</span> done
            </span>
          </div>
        </div>
      </PageHeader>

      <div className="w-full flex-1 px-4 py-4 sm:px-6">
        {projectTasks.length === 0 ? (
          <EmptyState
            icon={search.trim() ? SearchX : Plus}
            title={search.trim() ? "No matching tasks" : "No tasks in this project"}
            description={
              search.trim()
                ? "Try a different search term."
                : "Add the first task to start tracking this project."
            }
            action={
              !search.trim() ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setTaskDialog({ open: true, task: null })}
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  Add a task
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <section
                key={group.id}
                aria-labelledby={`project-${group.id}-heading`}
                className="min-w-0"
              >
                <div className="mb-1.5 flex items-center gap-2 px-0.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: group.fill }}
                    aria-hidden="true"
                  />
                  <h2
                    id={`project-${group.id}-heading`}
                    className="text-[11.5px] font-semibold tracking-[-0.01em] text-[#25262b]"
                  >
                    {group.label}
                  </h2>
                  <span className="text-[9px] text-[#a0a2a9]">
                    {group.tasks.length}
                  </span>
                </div>
                <Card className="overflow-hidden rounded-[10px] border-[#e4e5e8] shadow-none">
                  {group.tasks.length > 0 ? (
                    group.tasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        showProject={false}
                        onEdit={(item) =>
                          setTaskDialog({ open: true, task: item })
                        }
                        onDelete={setDeleteTarget}
                      />
                    ))
                  ) : (
                    <p className="px-3 py-2.5 text-[9.5px] text-[#a0a2a9]">
                      Nothing here right now.
                    </p>
                  )}
                </Card>
              </section>
            ))}
          </div>
        )}
      </div>

      <ProjectDialog
        open={projectDialog}
        project={project}
        onClose={() => setProjectDialog(false)}
      />
      <TaskDialog
        open={taskDialog.open}
        task={taskDialog.task}
        defaultProjectId={project.id}
        onClose={() => setTaskDialog({ open: false, task: null })}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteTask}
        loading={deleting}
        title="Delete task"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently deleted.`
            : undefined
        }
      />
      <ConfirmDialog
        open={confirmProjectDelete}
        onClose={() => setConfirmProjectDelete(false)}
        onConfirm={confirmDeleteProject}
        loading={deletingProject}
        title="Delete project"
        description={`"${project.name}" will be deleted. Its tasks will remain in your workspace without a project.`}
      />
    </div>
  );
}
