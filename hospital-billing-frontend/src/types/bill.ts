export interface BillItem {
  id?: number;
  bill_id?: number;
  service_id: number;
  service_name?: string;
  service_category?: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  subtotal?: number;
}

export interface Bill {
  id: number;
  bill_number: string;
  patient_id: number;
  doctor_id: number | null;
  bill_date: string;
  due_date: string | null;
  subtotal: number;
  tax_percent: number;
  tax_amount: number;
  discount: number;
  total_amount: number;
  amount_paid: number;
  status: "draft" | "issued" | "paid" | "partially_paid" | "cancelled";
  notes: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  patient_first_name?: string;
  patient_last_name?: string;
  patient_phone?: string;
  patient_email?: string;
  patient_address?: string;
  doctor_first_name?: string;
  doctor_last_name?: string;
  doctor_specialization?: string;
  items?: BillItem[];
}

export interface BillFormData {
  patient_id: number;
  doctor_id?: number;
  bill_date?: string;
  due_date?: string;
  tax_percent?: number;
  discount?: number;
  notes?: string;
  items: {
    service_id: number;
    description?: string;
    quantity: number;
    unit_price: number;
  }[];
}

export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalRevenue: number;
  pendingBills: number;
  todayBills: number;
  monthlyRevenue: { month: string; revenue: number }[];
  recentBills: Bill[];
}
