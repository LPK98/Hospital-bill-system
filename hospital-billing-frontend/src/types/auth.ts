export interface User {
  id: number;
  username: string;
  email: string;
  role: "admin" | "receptionist" | "doctor" | "patient";
  is_active: boolean;
  created_at: string;
  updated_at: string;
  doctor_id?: number;
  patient_id?: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  role?: string;
}
