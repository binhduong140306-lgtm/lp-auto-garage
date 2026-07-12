// Địa chỉ backend Node.js - đổi trong file .env (VITE_API_URL) nếu backend chạy ở nơi khác
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
// Gốc server (không có /api) - dùng để ghép đường dẫn ảnh tĩnh như /uploads/avatars/...
const SERVER_ROOT = BASE_URL.replace(/\/api\/?$/, "");

export function assetUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${SERVER_ROOT}${path}`;
}

const TOKEN_KEY = "lp_auto_garage_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Wrapper fetch dùng chung cho toàn bộ app:
 * - Tự gắn header Authorization nếu đã đăng nhập
 * - Tự parse JSON và ném lỗi có message tiếng Việt lấy từ backend
 */
export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  let body = null;
  try {
    body = await res.json();
  } catch {
    // một số response không có body (ví dụ 204)
  }

  if (!res.ok) {
    const message = body?.message || `Lỗi ${res.status} khi gọi ${path}`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return body;
}

export const api = {
  get: (path) => apiFetch(path, { method: "GET" }),
  post: (path, data) => apiFetch(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) => apiFetch(path, { method: "PUT", body: JSON.stringify(data) }),
  del: (path) => apiFetch(path, { method: "DELETE" }),
};
