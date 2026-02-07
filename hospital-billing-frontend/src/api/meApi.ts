import api from "./axiosInstance";
import { ApiResponse } from "../types/api";

// Doctor "me" endpoints
export const doctorMeApi = {
  getProfile: () => api.get<ApiResponse>("/me/doctor/profile"),
  getPatients: () => api.get<ApiResponse>("/me/doctor/patients"),
  getBills: () => api.get<ApiResponse>("/me/doctor/bills"),
  getStats: () => api.get<ApiResponse>("/me/doctor/stats"),
};

// Patient "me" endpoints
export const patientMeApi = {
  getProfile: () => api.get<ApiResponse>("/me/patient/profile"),
  getBills: () => api.get<ApiResponse>("/me/patient/bills"),
  getBillDetail: (id: number) =>
    api.get<ApiResponse>(`/me/patient/bills/${id}`),
  getStats: () => api.get<ApiResponse>("/me/patient/stats"),
};
