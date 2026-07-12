import { api } from "./client";

export function getRevenueReport(start, end) {
  return api.get(`/reports/revenue?start=${start}&end=${end}`);
}
