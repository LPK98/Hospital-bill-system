import api from "./axiosInstance";
import { Patient, PatientFormData } from "../types/patient";
import { ApiResponse, PaginatedResponse } from "../types/api";

export const patientApi = {
  getAll: (params?: { search?: string; page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Patient>>("/patients", { params }),

  getById: (id: number) => api.get<ApiResponse<Patient>>(`/patients/${id}`),

  create: (data: PatientFormData) =>
    api.post<ApiResponse<Patient>>("/patients", data),

  update: (id: number, data: PatientFormData) =>
    api.put<ApiResponse<Patient>>(`/patients/${id}`, data),

  delete: (id: number) => api.delete<ApiResponse>(`/patients/${id}`),
};
