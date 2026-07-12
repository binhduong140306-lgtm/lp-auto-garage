import { api } from "./client";

export function listServices({ search = "", page = 1, limit = 5 } = {}) {
  return api.get(`/services?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`);
}

export function createService(data) {
  return api.post("/services", data);
}

export function updateService(id, data) {
  return api.put(`/services/${id}`, data);
}

export function deleteService(id) {
  return api.del(`/services/${id}`);
}
