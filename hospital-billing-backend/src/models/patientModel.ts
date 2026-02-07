import pool from "../config/db.js";
import { Patient } from "../types/index.js";
import { ResultSetHeader } from "mysql2";

export const patientModel = {
  async findAll(params: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ rows: Patient[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    let whereClause = "";
    const queryParams: unknown[] = [];

    if (params.search) {
      whereClause =
        "WHERE first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?";
      const searchTerm = `%${params.search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const [countRows] = await pool.query<Patient[]>(
      `SELECT COUNT(*) as total FROM patients ${whereClause}`,
      queryParams,
    );
    const total = (countRows[0] as unknown as { total: number }).total;

    const [rows] = await pool.query<Patient[]>(
      `SELECT * FROM patients ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset],
    );

    return { rows, total };
  },

  async findById(id: number): Promise<Patient | null> {
    const [rows] = await pool.query<Patient[]>(
      "SELECT * FROM patients WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  },

  async create(data: Partial<Patient>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, blood_group) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        data.first_name,
        data.last_name,
        data.date_of_birth,
        data.gender,
        data.phone,
        data.email,
        data.address,
        data.blood_group,
      ],
    );
    return result.insertId;
  },

  async update(id: number, data: Partial<Patient>): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE patients SET first_name = ?, last_name = ?, date_of_birth = ?, gender = ?, phone = ?, email = ?, address = ?, blood_group = ? WHERE id = ?",
      [
        data.first_name,
        data.last_name,
        data.date_of_birth,
        data.gender,
        data.phone,
        data.email,
        data.address,
        data.blood_group,
        id,
      ],
    );
    return result.affectedRows > 0;
  },

  async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM patients WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  },

  async count(): Promise<number> {
    const [rows] = await pool.query<Patient[]>(
      "SELECT COUNT(*) as total FROM patients",
    );
    return (rows[0] as unknown as { total: number }).total;
  },
};
