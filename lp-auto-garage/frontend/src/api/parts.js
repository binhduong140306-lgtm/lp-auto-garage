import { api } from "./client";

export function listParts({ search = "", page = 1, limit = 5 } = {}) {
  return api.get(`/parts?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`);
}

export function createPart(data) {
  return api.post("/parts", data);
}

export function updatePart(id, data) {
  return api.put(`/parts/${id}`, data);
}

export function deletePart(id) {
  return api.del(`/parts/${id}`);
}
