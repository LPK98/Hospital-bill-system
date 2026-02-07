import api from "./axiosInstance";
import { LoginData, RegisterData, AuthResponse, User } from "../types/auth";
import { ApiResponse } from "../types/api";

export const authApi = {
  login: (data: LoginData) =>
    api.post<ApiResponse<AuthResponse>>("/auth/login", data),

  register: (data: RegisterData) =>
    api.post<ApiResponse<AuthResponse>>("/auth/register", data),

  getProfile: () => api.get<ApiResponse<User>>("/auth/me"),
};
