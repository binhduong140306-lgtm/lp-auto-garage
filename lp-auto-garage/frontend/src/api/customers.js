import { api } from "./client";

export function listCustomers({ search = "", page = 1, limit = 5 } = {}) {
  return api.get(`/customers?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`);
}

export function createCustomer(data) {
  return api.post("/customers", data);
}

export function updateCustomer(id, data) {
  return api.put(`/customers/${id}`, data);
}

export function deleteCustomer(id) {
  return api.del(`/customers/${id}`);
}
