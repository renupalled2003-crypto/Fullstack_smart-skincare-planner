import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("glowToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function apiRequest(path, options = {}) {
  try {
    const body = options.body;
    const data = typeof body === "string" ? JSON.parse(body) : body;
    const response = await api.request({
      url: path,
      method: options.method || "GET",
      data,
      headers: options.headers
    });
    return response.data;
  } catch (requestError) {
    const error = new Error(
      requestError.response?.data?.message ||
      (requestError.request
        ? "Cannot reach the API. Check that the backend is running and MongoDB is connected."
        : requestError.message)
    );
    error.status = requestError.response?.status;
    throw error;
  }
}
