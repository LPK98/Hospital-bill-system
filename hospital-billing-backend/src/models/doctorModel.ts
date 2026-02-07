import pool from "../config/db.js";
import { Doctor } from "../types/index.js";
import { ResultSetHeader } from "mysql2";

export const doctorModel = {
  async findAll(params: {
    search?: string;
    specialization?: string;
    page?: number;
    limit?: number;
  }): Promise<{ rows: Doctor[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const queryParams: unknown[] = [];

    if (params.search) {
      conditions.push(
        "(first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)",
      );
      const searchTerm = `%${params.search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }
    if (params.specialization) {
      conditions.push("specialization = ?");
      queryParams.push(params.specialization);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [countRows] = await pool.query<Doctor[]>(
      `SELECT COUNT(*) as total FROM doctors ${whereClause}`,
      queryParams,
    );
    const total = (countRows[0] as unknown as { total: number }).total;

    const [rows] = await pool.query<Doctor[]>(
      `SELECT * FROM doctors ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset],
    );

    return { rows, total };
  },

  async findById(id: number): Promise<Doctor | null> {
    const [rows] = await pool.query<Doctor[]>(
      "SELECT * FROM doctors WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  },

  async create(data: Partial<Doctor>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO doctors (user_id, first_name, last_name, specialization, phone, email, license_number) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        data.user_id,
        data.first_name,
        data.last_name,
        data.specialization,
        data.phone,
        data.email,
        data.license_number,
      ],
    );
    return result.insertId;
  },

  async update(id: number, data: Partial<Doctor>): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE doctors SET first_name = ?, last_name = ?, specialization = ?, phone = ?, email = ?, license_number = ? WHERE id = ?",
      [
        data.first_name,
        data.last_name,
        data.specialization,
        data.phone,
        data.email,
        data.license_number,
        id,
      ],
    );
    return result.affectedRows > 0;
  },

  async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM doctors WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  },

  async count(): Promise<number> {
    const [rows] = await pool.query<Doctor[]>(
      "SELECT COUNT(*) as total FROM doctors",
    );
    return (rows[0] as unknown as { total: number }).total;
  },

  async getSpecializations(): Promise<string[]> {
    const [rows] = await pool.query<Doctor[]>(
      "SELECT DISTINCT specialization FROM doctors ORDER BY specialization",
    );
    return rows.map((r) => r.specialization);
  },
};
