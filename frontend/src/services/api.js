import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("taskflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem("taskflow_token");
      localStorage.removeItem("taskflow_user");
      window.dispatchEvent(new window.Event("taskflow:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export function apiError(error, fallback = "Something went wrong. Please try again.") {
  if (error?.response?.data?.details) {
    const first = Object.values(error.response.data.details)[0];
    if (Array.isArray(first) && first.length > 0) return first[0];
  }
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.request) {
    return "Unable to reach the server. Check that the backend is running and try again.";
  }
  return error?.message || fallback;
}

export default api;
