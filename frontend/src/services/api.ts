import axios from "axios";

// Use environment variable or default to backend URL
// In development, point directly to backend server (CORS is configured)
// In production/Docker, use relative URL or set REACT_APP_API_URL
const baseURL = process.env.REACT_APP_API_URL || "http://localhost:8081/api";

const api = axios.create({
  baseURL: baseURL,
  headers: { "Content-Type": "application/json" },
});

export default api;