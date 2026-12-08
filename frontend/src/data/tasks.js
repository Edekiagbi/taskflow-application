export const taskStatuses = [
  {
    id: "todo",
    label: "To do",
    color: "#79C6EB",
    fill: "#4FAED9",
    soft: "#EEF8FD",
    text: "#1F6D8C",
  },
  {
    id: "in_progress",
    label: "In progress",
    color: "#A9A0F0",
    fill: "#6C63D9",
    soft: "#F1EFFD",
    text: "#4F48AE",
  },
  {
    id: "done",
    label: "Done",
    color: "#7BDD97",
    fill: "#32C75A",
    soft: "#EAF9EF",
    text: "#237A3D",
  },
];

export const statusById = Object.fromEntries(
  taskStatuses.map((status) => [status.id, status])
);

export function parseDate(value) {
  if (!value) return null;
  if (typeof value === "string") {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "No due date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year:
      date.getFullYear() === new Date().getFullYear()
        ? undefined
        : "numeric",
  });
}

export function toDateInput(value) {
  const date = parseDate(value);
  if (!date) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isOverdue(task) {
  if (!task.due_date || task.status === "done") return false;
  const due = parseDate(task.due_date);
  if (!due) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

export function initials(name) {
  if (!name) return "TF";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
