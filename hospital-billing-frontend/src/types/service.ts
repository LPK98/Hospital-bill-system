export interface Service {
  id: number;
  name: string;
  description: string | null;
  category: string | null;
  unit_price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceFormData {
  name: string;
  description?: string;
  category?: string;
  unit_price: number;
}
