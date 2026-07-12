import { api } from "./client";

export function listVehicles({ search = "", page = 1, limit = 5 } = {}) {
  return api.get(`/vehicles?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`);
}

export function createVehicle(data) {
  return api.post("/vehicles", data);
}

export function updateVehicle(id, data) {
  return api.put(`/vehicles/${id}`, data);
}

export function deleteVehicle(id) {
  return api.del(`/vehicles/${id}`);
}
