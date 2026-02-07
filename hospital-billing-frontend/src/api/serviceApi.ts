import api from "./axiosInstance";
import { Service, ServiceFormData } from "../types/service";
import { ApiResponse, PaginatedResponse } from "../types/api";

export const serviceApi = {
  getAll: (params?: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }) => api.get<PaginatedResponse<Service>>("/services", { params }),

  getAllActive: () => api.get<ApiResponse<Service[]>>("/services/active"),

  getById: (id: number) => api.get<ApiResponse<Service>>(`/services/${id}`),

  create: (data: ServiceFormData) =>
    api.post<ApiResponse<Service>>("/services", data),

  update: (id: number, data: ServiceFormData) =>
    api.put<ApiResponse<Service>>(`/services/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse>(`/services/${id}`),

  getCategories: () => api.get<ApiResponse<string[]>>("/services/categories"),
};
