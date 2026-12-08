import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  FolderKanban,
  Pencil,
  Plus,
  SearchX,
  Trash2,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/dashboard/EmptyState";
import ProjectDialog from "@/components/projects/ProjectDialog";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useWorkspace } from "@/context/WorkspaceContext";

function ProjectCard({ project, onEdit, onDelete }) {
  const total = project.task_count || 0;
  const done = project.done_count || 0;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const open = total - done;

  return (
    <Card className="group flex min-w-0 flex-col rounded-[10px] border-[#e4e5e8] p-3.5 shadow-none transition-colors hover:border-[#d6d7dc]">
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f3f1fd] text-[#4f48ae]">
          <FolderKanban className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <Link
            to={`/projects/${project.id}`}
            className="block truncate text-[12px] font-semibold tracking-[-0.01em] text-[#25262b] hover:text-[#4f48ae]"
          >
            {project.name}
          </Link>
          <p className="mt-0.5 line-clamp-2 min-h-[24px] text-[9.5px] leading-relaxed text-[#92949b]">
            {project.description || "No description yet."}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.name}`}
            className="flex h-6 w-6 items-center justify-center rounded text-[#a0a2a9] transition-colors hover:bg-[#f0f0f2] hover:text-[#25262b]"
          >
            <Pencil className="h-3 w-3" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="flex h-6 w-6 items-center justify-center rounded text-[#a0a2a9] transition-colors hover:bg-[#fdf1f1] hover:text-[#b23b3b]"
          >
            <Trash2 className="h-3 w-3" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[8.5px] text-[#92949b]">
          <span>
            {done} of {total} tasks done
          </span>
          <span className="font-medium text-[#5c5f66]">{percent}%</span>
        </div>
        <Progress value={percent} className="mt-1.5 h-1.5 bg-[#f0f0f2]" />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f4f4f5] pt-2.5">
        <span className="text-[8.5px] text-[#a0a2a9]">
          {open === 0 && total > 0
            ? "Complete"
            : `${open} open task${open === 1 ? "" : "s"}`}
        </span>
        <Link
          to={`/projects/${project.id}`}
          className="inline-flex items-center gap-0.5 text-[9px] font-medium text-[#6c63d9] transition-colors hover:text-[#4f48ae]"
        >
          Open
          <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2} />
        </Link>
      </div>
    </Card>
  );
}

export default function Projects() {
  const { projects, search, loading, deleteProject } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projectDialog, setProjectDialog] = useState({
    open: false,
    project: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setProjectDialog({ open: true, project: null });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const query = search.trim().toLowerCase();
  const visibleProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (!query) return true;
        return (
          project.name.toLowerCase().includes(query) ||
          (project.description || "").toLowerCase().includes(query)
        );
      }),
    [projects, query]
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex min-h-full w-full min-w-0 flex-col">
      <PageHeader
        eyebrow="Workspace"
        title="Projects"
        description="Create projects, assign tasks and follow progress."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => setProjectDialog({ open: true, project: null })}
          >
            <Plus className="h-3 w-3" strokeWidth={2} />
            New project
          </Button>
        }
      />

      <div className="w-full flex-1 px-4 py-4 sm:px-6">
        {loading && projects.length === 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[164px] animate-pulse rounded-[10px] border border-[#e4e5e8] bg-white"
              />
            ))}
          </div>
        ) : visibleProjects.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={(item) =>
                  setProjectDialog({ open: true, project: item })
                }
                onDelete={setDeleteTarget}
              />
            ))}
            <button
              type="button"
              onClick={() => setProjectDialog({ open: true, project: null })}
              className="flex min-h-[164px] flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#dfe0e4] bg-[#fbfbfc] text-[#92949b] transition-colors hover:border-[#cfd0d6] hover:bg-[#f7f7f9] hover:text-[#6c63d9]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e4e5e8] bg-white">
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="text-[10px] font-medium">New project</span>
            </button>
          </div>
        ) : (
          <EmptyState
            icon={query ? SearchX : FolderKanban}
            title={query ? "No matching projects" : "No projects yet"}
            description={
              query
                ? "Try a different search term."
                : "Projects keep related tasks together. Create one to get started."
            }
            action={
              !query ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setProjectDialog({ open: true, project: null })
                  }
                >
                  <Plus className="h-3 w-3" strokeWidth={2} />
                  Create your first project
                </Button>
              ) : null
            }
          />
        )}
      </div>

      <ProjectDialog
        open={projectDialog.open}
        project={projectDialog.project}
        onClose={() => setProjectDialog({ open: false, project: null })}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete project"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be deleted. Its tasks will remain in your workspace without a project.`
            : undefined
        }
      />
    </div>
  );
}
