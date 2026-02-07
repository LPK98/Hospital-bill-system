import { billModel } from "../models/billModel.js";
import { patientModel } from "../models/patientModel.js";

interface BillItemInput {
  service_id: number;
  description?: string;
  quantity: number;
  unit_price: number;
}

export const billService = {
  async getAll(params: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    return billModel.findAll(params);
  },

  async getById(id: number) {
    const bill = await billModel.findById(id);
    if (!bill) throw new Error("Bill not found");
    const items = await billModel.getItems(id);
    return { ...bill, items };
  },

  async create(data: {
    patient_id: number;
    doctor_id?: number;
    bill_date?: string;
    due_date?: string;
    tax_percent?: number;
    discount?: number;
    notes?: string;
    created_by?: number;
    items: BillItemInput[];
  }) {
    // Verify patient exists
    const patient = await patientModel.findById(data.patient_id);
    if (!patient) throw new Error("Patient not found");

    // Calculate totals
    const taxPercent = data.tax_percent ?? 0;
    const discount = data.discount ?? 0;
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );
    const taxAmount = subtotal * (taxPercent / 100);
    const totalAmount = subtotal + taxAmount - discount;

    // Generate bill number
    const billNumber = await billModel.getNextBillNumber();

    // Create bill
    const billId = await billModel.create({
      bill_number: billNumber,
      patient_id: data.patient_id,
      doctor_id: data.doctor_id || null,
      bill_date: data.bill_date || new Date().toISOString().split("T")[0],
      due_date: data.due_date || null,
      subtotal,
      tax_percent: taxPercent,
      tax_amount: taxAmount,
      discount,
      total_amount: totalAmount,
      status: "draft",
      notes: data.notes || null,
      created_by: data.created_by,
    } as never);

    // Add items
    for (const item of data.items) {
      await billModel.addItem({
        bill_id: billId,
        service_id: item.service_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price,
      } as never);
    }

    return this.getById(billId);
  },

  async update(
    id: number,
    data: {
      patient_id: number;
      doctor_id?: number;
      bill_date: string;
      due_date?: string;
      tax_percent: number;
      discount: number;
      notes?: string;
      status?: string;
      amount_paid?: number;
      items: BillItemInput[];
    },
  ) {
    const existing = await billModel.findById(id);
    if (!existing) throw new Error("Bill not found");

    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );
    const taxAmount = subtotal * (data.tax_percent / 100);
    const totalAmount = subtotal + taxAmount - data.discount;

    await billModel.update(id, {
      patient_id: data.patient_id,
      doctor_id: data.doctor_id || null,
      bill_date: data.bill_date,
      due_date: data.due_date || null,
      subtotal,
      tax_percent: data.tax_percent,
      tax_amount: taxAmount,
      discount: data.discount,
      total_amount: totalAmount,
      amount_paid: data.amount_paid || existing.amount_paid,
      status: data.status || existing.status,
      notes: data.notes,
    } as never);

    // Replace items
    await billModel.deleteItems(id);
    for (const item of data.items) {
      await billModel.addItem({
        bill_id: id,
        service_id: item.service_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price,
      } as never);
    }

    return this.getById(id);
  },

  async updateStatus(id: number, status: string, amountPaid?: number) {
    const existing = await billModel.findById(id);
    if (!existing) throw new Error("Bill not found");
    await billModel.updateStatus(id, status, amountPaid);
    return this.getById(id);
  },

  async delete(id: number) {
    const existing = await billModel.findById(id);
    if (!existing) throw new Error("Bill not found");
    if (existing.status !== "draft")
      throw new Error("Only draft bills can be deleted");
    return billModel.delete(id);
  },

  async getDashboardStats() {
    const patientCount = await patientModel.count();
    const {
      totalRevenue,
      pendingBills,
      todayBills,
      monthlyRevenue,
      recentBills,
    } = await billModel.getDashboardStats();
    const { doctorModel } = await import("../models/doctorModel.js");
    const doctorCount = await doctorModel.count();

    return {
      totalPatients: patientCount,
      totalDoctors: doctorCount,
      totalRevenue,
      pendingBills,
      todayBills,
      monthlyRevenue,
      recentBills,
    };
  },
};
