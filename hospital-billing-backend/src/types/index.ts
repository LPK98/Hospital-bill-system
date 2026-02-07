import { RowDataPacket } from "mysql2";

// User types
export interface User extends RowDataPacket {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: "admin" | "receptionist" | "doctor" | "patient";
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// Doctor types
export interface Doctor extends RowDataPacket {
  id: number;
  user_id: number | null;
  first_name: string;
  last_name: string;
  specialization: string;
  phone: string | null;
  email: string | null;
  license_number: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// Patient types
export interface Patient extends RowDataPacket {
  id: number;
  first_name: string;
  last_name: string;
  date_of_birth: Date;
  gender: "Male" | "Female" | "Other";
  phone: string;
  email: string | null;
  address: string | null;
  blood_group: string | null;
  created_at: Date;
  updated_at: Date;
}

// Service types
export interface Service extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  unit_price: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// Bill types
export interface Bill extends RowDataPacket {
  id: number;
  bill_number: string;
  patient_id: number;
  doctor_id: number | null;
  bill_date: Date;
  due_date: Date | null;
  subtotal: number;
  tax_percent: number;
  tax_amount: number;
  discount: number;
  total_amount: number;
  amount_paid: number;
  status: "draft" | "issued" | "paid" | "partially_paid" | "cancelled";
  notes: string | null;
  created_by: number | null;
  created_at: Date;
  updated_at: Date;
}

// BillItem types
export interface BillItem extends RowDataPacket {
  id: number;
  bill_id: number;
  service_id: number;
  description: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: Date;
}

// API Response
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard Stats
export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalRevenue: number;
  pendingBills: number;
  todayBills: number;
  recentBills: Bill[];
  monthlyRevenue: { month: string; revenue: number }[];
}

// Auth types
export interface AuthPayload {
  userId: number;
  role: string;
  doctorId?: number;
  patientId?: number;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}
