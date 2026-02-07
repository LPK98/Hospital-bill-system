import api from "./axiosInstance";
import { Bill, BillFormData, DashboardStats } from "../types/bill";
import { ApiResponse, PaginatedResponse } from "../types/api";

export const billingApi = {
  getAll: (params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => api.get<PaginatedResponse<Bill>>("/bills", { params }),

  getById: (id: number) => api.get<ApiResponse<Bill>>(`/bills/${id}`),

  create: (data: BillFormData) => api.post<ApiResponse<Bill>>("/bills", data),

  update: (id: number, data: BillFormData) =>
    api.put<ApiResponse<Bill>>(`/bills/${id}`, data),

  updateStatus: (id: number, data: { status: string; amount_paid?: number }) =>
    api.patch<ApiResponse<Bill>>(`/bills/${id}/status`, data),

  delete: (id: number) => api.delete<ApiResponse>(`/bills/${id}`),

  getDashboardStats: () =>
    api.get<ApiResponse<DashboardStats>>("/bills/dashboard"),
};
