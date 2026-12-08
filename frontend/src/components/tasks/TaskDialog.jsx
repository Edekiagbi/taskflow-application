import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/context/WorkspaceContext";
import { taskStatuses, toDateInput } from "@/data/tasks";
import { apiError } from "@/services/api";

const emptyForm = {
  title: "",
  description: "",
  status: "todo",
  project_id: "",
  due_date: "",
};

export default function TaskDialog({
  open,
  onClose,
  task = null,
  defaultProjectId = "",
}) {
  const { projects, createTask, updateTask } = useWorkspace();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      task
        ? {
            title: task.title || "",
            description: task.description || "",
            status: task.status || "todo",
            project_id: task.project_id ? String(task.project_id) : "",
            due_date: toDateInput(task.due_date),
          }
        : { ...emptyForm, project_id: String(defaultProjectId || "") }
    );
  }, [open, task, defaultProjectId]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Give the task a title.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      project_id: form.project_id ? Number(form.project_id) : null,
      due_date: form.due_date || null,
    };
    try {
      if (task) await updateTask(task.id, payload);
      else await createTask(payload);
      onClose();
    } catch (requestError) {
      setError(apiError(requestError, "Unable to save the task."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={task ? "Edit task" : "New task"}
      description={
        task
          ? "Update the details and status of this task."
          : "Add a task to your workspace and assign it to a project."
      }
    >
      <form className="space-y-3" onSubmit={submit}>
        {error ? (
          <div
            role="alert"
            className="rounded-md border border-[#f3d3d3] bg-[#fdf4f4] px-2 py-1.5 text-[9.5px] leading-relaxed text-[#b23b3b]"
          >
            {error}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
            Task title
          </span>
          <Input
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="e.g. Review onboarding flow"
            autoFocus
            maxLength={200}
            required
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
            Description <span className="text-[#b3b5bb]">(optional)</span>
          </span>
          <Textarea
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Add context, links or acceptance notes..."
            maxLength={5000}
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
              Status
            </span>
            <Select
              value={form.status}
              onChange={(event) => update("status", event.target.value)}
            >
              {taskStatuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </Select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
              Due date <span className="text-[#b3b5bb]">(optional)</span>
            </span>
            <Input
              type="date"
              value={form.due_date}
              onChange={(event) => update("due_date", event.target.value)}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-[9px] font-medium text-[#5c5f66]">
            Project
          </span>
          <Select
            value={form.project_id}
            onChange={(event) => update("project_id", event.target.value)}
          >
            <option value="">No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        </label>

        <div className="flex items-center justify-end gap-1.5 border-t border-[#f0f0f1] pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : null}
            {task ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
