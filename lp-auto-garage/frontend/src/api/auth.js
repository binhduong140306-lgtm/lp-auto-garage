import { api, setToken, clearToken, getToken } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function login(username, password) {
  const res = await api.post("/auth/login", { username, password });
  setToken(res.token);
  return res.user;
}

export function logout() {
  clearToken();
}

export function fetchMe() {
  return api.get("/auth/me");
}

export function updateMe(data) {
  return api.put("/auth/me", data);
}

export function changePassword(currentPassword, newPassword) {
  return api.put("/auth/change-password", { currentPassword, newPassword });
}

/**
 * Tải ảnh đại diện lên - dùng FormData nên KHÔNG dùng apiFetch (vốn luôn set
 * Content-Type: application/json); trình duyệt tự thêm header multipart đúng boundary.
 */
export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("avatar", file);

  const res = await fetch(`${BASE_URL}/auth/avatar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.message || "Tải ảnh lên thất bại.");
  }
  return body; // { avatarUrl }
}
