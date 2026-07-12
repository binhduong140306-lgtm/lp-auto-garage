import { api } from "./client";

export function getInvoice(orderId) {
  return api.get(`/invoices/${orderId}`);
}

export function saveInvoice(orderId, data) {
  return api.post(`/invoices/${orderId}`, data);
}

export function aiCheckInvoice(orderId) {
  return api.post(`/invoices/${orderId}/ai-check`, {});
}
