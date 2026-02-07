import pool from "../config/db.js";
import { Bill, BillItem } from "../types/index.js";
import { ResultSetHeader } from "mysql2";

export const billModel = {
  async findAll(params: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ rows: Bill[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const queryParams: unknown[] = [];

    if (params.search) {
      conditions.push(
        "(b.bill_number LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)",
      );
      const searchTerm = `%${params.search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }
    if (params.status) {
      conditions.push("b.status = ?");
      queryParams.push(params.status);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [countRows] = await pool.query<Bill[]>(
      `SELECT COUNT(*) as total FROM bills b LEFT JOIN patients p ON b.patient_id = p.id ${whereClause}`,
      queryParams,
    );
    const total = (countRows[0] as unknown as { total: number }).total;

    const [rows] = await pool.query<Bill[]>(
      `SELECT b.*, 
        p.first_name as patient_first_name, p.last_name as patient_last_name,
        d.first_name as doctor_first_name, d.last_name as doctor_last_name
      FROM bills b
      LEFT JOIN patients p ON b.patient_id = p.id
      LEFT JOIN doctors d ON b.doctor_id = d.id
      ${whereClause}
      ORDER BY b.created_at DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset],
    );

    return { rows, total };
  },

  async findById(id: number): Promise<Bill | null> {
    const [rows] = await pool.query<Bill[]>(
      `SELECT b.*, 
        p.first_name as patient_first_name, p.last_name as patient_last_name, p.phone as patient_phone, p.email as patient_email, p.address as patient_address,
        d.first_name as doctor_first_name, d.last_name as doctor_last_name, d.specialization as doctor_specialization
      FROM bills b
      LEFT JOIN patients p ON b.patient_id = p.id
      LEFT JOIN doctors d ON b.doctor_id = d.id
      WHERE b.id = ?`,
      [id],
    );
    return rows[0] || null;
  },

  async getItems(billId: number): Promise<BillItem[]> {
    const [rows] = await pool.query<BillItem[]>(
      `SELECT bi.*, s.name as service_name, s.category as service_category
      FROM bill_items bi
      LEFT JOIN services s ON bi.service_id = s.id
      WHERE bi.bill_id = ?
      ORDER BY bi.id`,
      [billId],
    );
    return rows;
  },

  async create(data: Partial<Bill>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO bills (bill_number, patient_id, doctor_id, bill_date, due_date, subtotal, tax_percent, tax_amount, discount, total_amount, amount_paid, status, notes, created_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.bill_number,
        data.patient_id,
        data.doctor_id,
        data.bill_date,
        data.due_date,
        data.subtotal,
        data.tax_percent,
        data.tax_amount,
        data.discount,
        data.total_amount,
        data.amount_paid || 0,
        data.status || "draft",
        data.notes,
        data.created_by,
      ],
    );
    return result.insertId;
  },

  async addItem(data: Partial<BillItem>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO bill_items (bill_id, service_id, description, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)",
      [
        data.bill_id,
        data.service_id,
        data.description,
        data.quantity,
        data.unit_price,
        data.total_price,
      ],
    );
    return result.insertId;
  },

  async deleteItems(billId: number): Promise<void> {
    await pool.query("DELETE FROM bill_items WHERE bill_id = ?", [billId]);
  },

  async update(id: number, data: Partial<Bill>): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE bills SET patient_id = ?, doctor_id = ?, bill_date = ?, due_date = ?, subtotal = ?, tax_percent = ?, tax_amount = ?, discount = ?, total_amount = ?, amount_paid = ?, status = ?, notes = ? WHERE id = ?`,
      [
        data.patient_id,
        data.doctor_id,
        data.bill_date,
        data.due_date,
        data.subtotal,
        data.tax_percent,
        data.tax_amount,
        data.discount,
        data.total_amount,
        data.amount_paid,
        data.status,
        data.notes,
        id,
      ],
    );
    return result.affectedRows > 0;
  },

  async updateStatus(
    id: number,
    status: string,
    amountPaid?: number,
  ): Promise<boolean> {
    let query = "UPDATE bills SET status = ?";
    const params: unknown[] = [status];
    if (amountPaid !== undefined) {
      query += ", amount_paid = ?";
      params.push(amountPaid);
    }
    query += " WHERE id = ?";
    params.push(id);
    const [result] = await pool.query<ResultSetHeader>(query, params);
    return result.affectedRows > 0;
  },

  async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM bills WHERE id = ? AND status = "draft"',
      [id],
    );
    return result.affectedRows > 0;
  },

  async getNextBillNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const [rows] = await pool.query<Bill[]>(
      `SELECT bill_number FROM bills WHERE bill_number LIKE ? ORDER BY id DESC LIMIT 1`,
      [`BILL-${year}-%`],
    );
    if (rows.length === 0) {
      return `BILL-${year}-00001`;
    }
    const lastNum = parseInt(rows[0].bill_number.split("-")[2], 10);
    return `BILL-${year}-${String(lastNum + 1).padStart(5, "0")}`;
  },

  async getDashboardStats(): Promise<{
    totalRevenue: number;
    pendingBills: number;
    todayBills: number;
    monthlyRevenue: { month: string; revenue: number }[];
    recentBills: Bill[];
  }> {
    const [revenueRows] = await pool.query<Bill[]>(
      "SELECT COALESCE(SUM(amount_paid), 0) as totalRevenue FROM bills WHERE status IN ('paid', 'partially_paid')",
    );
    const totalRevenue = (revenueRows[0] as unknown as { totalRevenue: number })
      .totalRevenue;

    const [pendingRows] = await pool.query<Bill[]>(
      "SELECT COUNT(*) as pendingBills FROM bills WHERE status IN ('draft', 'issued', 'partially_paid')",
    );
    const pendingBills = (pendingRows[0] as unknown as { pendingBills: number })
      .pendingBills;

    const [todayRows] = await pool.query<Bill[]>(
      "SELECT COUNT(*) as todayBills FROM bills WHERE DATE(bill_date) = CURDATE()",
    );
    const todayBills = (todayRows[0] as unknown as { todayBills: number })
      .todayBills;

    const [monthlyRows] = await pool.query<Bill[]>(
      `SELECT DATE_FORMAT(bill_date, '%Y-%m') as month, COALESCE(SUM(amount_paid), 0) as revenue
       FROM bills WHERE bill_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(bill_date, '%Y-%m') ORDER BY month`,
    );
    const monthlyRevenue = monthlyRows as unknown as {
      month: string;
      revenue: number;
    }[];

    const [recentBills] = await pool.query<Bill[]>(
      `SELECT b.*, p.first_name as patient_first_name, p.last_name as patient_last_name
       FROM bills b LEFT JOIN patients p ON b.patient_id = p.id
       ORDER BY b.created_at DESC LIMIT 5`,
    );

    return {
      totalRevenue,
      pendingBills,
      todayBills,
      monthlyRevenue,
      recentBills,
    };
  },
};
