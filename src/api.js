export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const ADMIN_ACCESS_CODE =
  import.meta.env.VITE_ADMIN_ACCESS_CODE || "admin";

export const apiUrl = (path) => `${API_BASE_URL}${path}`;
