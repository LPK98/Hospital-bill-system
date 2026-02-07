import api from "./axiosInstance";
import { Doctor, DoctorFormData } from "../types/doctor";
import { ApiResponse, PaginatedResponse } from "../types/api";

export const doctorApi = {
  getAll: (params?: {
    search?: string;
    specialization?: string;
    page?: number;
    limit?: number;
  }) => api.get<PaginatedResponse<Doctor>>("/doctors", { params }),

  getById: (id: number) => api.get<ApiResponse<Doctor>>(`/doctors/${id}`),

  create: (data: DoctorFormData) =>
    api.post<ApiResponse<Doctor>>("/doctors", data),

  update: (id: number, data: DoctorFormData) =>
    api.put<ApiResponse<Doctor>>(`/doctors/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse>(`/doctors/${id}`),

  getSpecializations: () =>
    api.get<ApiResponse<string[]>>("/doctors/specializations"),
};
