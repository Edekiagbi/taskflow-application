import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/context/WorkspaceContext";
import { apiError } from "@/services/api";

const emptyForm = { name: "", description: "" };

export default function ProjectDialog({ open, onClose, project = null }) {
  const { createProject, updateProject } = useWorkspace();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      project
        ? { name: project.name || "", description: project.description || "" }
        : emptyForm
    );
  }, [open, project]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Give the project a name.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
    };
    try {
      if (project) await updateProject(project.id, payload);
      else await createProject(payload);
      onClose();
    } catch (requestError) {
      setError(apiError(requestError, "Unable to save the project."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={project ? "Edit project" : "New project"}
      description={
        project
          ? "Update the name and description of this project."
          : "Create a workspace for a new stream of work."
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
            Project name
          </span>
          <Input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="e.g. Website redesign"
            autoFocus
            maxLength={150}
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
            placeholder="What is this project about?"
            maxLength={5000}
          />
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
            {project ? "Save changes" : "Create project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
