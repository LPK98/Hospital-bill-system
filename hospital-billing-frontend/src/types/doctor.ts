export interface Doctor {
  id: number;
  user_id: number | null;
  first_name: string;
  last_name: string;
  specialization: string;
  phone: string | null;
  email: string | null;
  license_number: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DoctorFormData {
  first_name: string;
  last_name: string;
  specialization: string;
  phone?: string;
  email?: string;
  license_number?: string;
}
