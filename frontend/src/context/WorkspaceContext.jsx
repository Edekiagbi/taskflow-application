import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { apiError } from "@/services/api";

const WorkspaceContext = createContext(null);

const emptyStats = { total: 0, todo: 0, in_progress: 0, done: 0 };

export function WorkspaceProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [projectsResponse, tasksResponse, statsResponse] = await Promise.all([
        api.get("/projects"),
        api.get("/tasks"),
        api.get("/tasks/stats"),
      ]);
      setProjects(projectsResponse.data);
      setTasks(tasksResponse.data);
      setStats(statsResponse.data);
      setError("");
    } catch (requestError) {
      setError(apiError(requestError, "Unable to load your workspace."));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createProject = useCallback(
    async (values) => {
      const { data } = await api.post("/projects", values);
      await refresh(true);
      return data;
    },
    [refresh]
  );

  const updateProject = useCallback(
    async (id, values) => {
      const { data } = await api.put(`/projects/${id}`, values);
      await refresh(true);
      return data;
    },
    [refresh]
  );

  const deleteProject = useCallback(
    async (id) => {
      await api.delete(`/projects/${id}`);
      await refresh(true);
    },
    [refresh]
  );

  const createTask = useCallback(
    async (values) => {
      const { data } = await api.post("/tasks", values);
      await refresh(true);
      return data;
    },
    [refresh]
  );

  const updateTask = useCallback(
    async (id, values) => {
      const { data } = await api.put(`/tasks/${id}`, values);
      await refresh(true);
      return data;
    },
    [refresh]
  );

  const deleteTask = useCallback(
    async (id) => {
      await api.delete(`/tasks/${id}`);
      await refresh(true);
    },
    [refresh]
  );

  const value = useMemo(
    () => ({
      projects,
      tasks,
      stats,
      loading,
      error,
      search,
      setSearch,
      refresh,
      createProject,
      updateProject,
      deleteProject,
      createTask,
      updateTask,
      deleteTask,
    }),
    [
      projects,
      tasks,
      stats,
      loading,
      error,
      search,
      refresh,
      createProject,
      updateProject,
      deleteProject,
      createTask,
      updateTask,
      deleteTask,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}
