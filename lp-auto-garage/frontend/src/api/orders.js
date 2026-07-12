import { api } from "./client";

export function listOrders({ search = "", status = "", page = 1, limit = 5 } = {}) {
  return api.get(`/orders?search=${encodeURIComponent(search)}&status=${status}&page=${page}&limit=${limit}`);
}

export function getOrder(id) {
  return api.get(`/orders/${id}`);
}

// data: { customerId, vehicleId, issue, receivedAt, services: [{serviceId, qty}], parts: [{partId, qty}] }
export function createOrder(data) {
  return api.post("/orders", data);
}

export function updateOrderStatus(id, status) {
  return api.put(`/orders/${id}/status`, { status });
}
