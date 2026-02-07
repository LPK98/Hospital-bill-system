import pool from "../config/db.js";
import { Service } from "../types/index.js";
import { ResultSetHeader } from "mysql2";

export const serviceModel = {
  async findAll(params: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<{ rows: Service[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;

    const conditions: string[] = ["is_active = TRUE"];
    const queryParams: unknown[] = [];

    if (params.search) {
      conditions.push("(name LIKE ? OR description LIKE ?)");
      const searchTerm = `%${params.search}%`;
      queryParams.push(searchTerm, searchTerm);
    }
    if (params.category) {
      conditions.push("category = ?");
      queryParams.push(params.category);
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    const [countRows] = await pool.query<Service[]>(
      `SELECT COUNT(*) as total FROM services ${whereClause}`,
      queryParams,
    );
    const total = (countRows[0] as unknown as { total: number }).total;

    const [rows] = await pool.query<Service[]>(
      `SELECT * FROM services ${whereClause} ORDER BY category, name LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset],
    );

    return { rows, total };
  },

  async findAllActive(): Promise<Service[]> {
    const [rows] = await pool.query<Service[]>(
      "SELECT * FROM services WHERE is_active = TRUE ORDER BY category, name",
    );
    return rows;
  },

  async findById(id: number): Promise<Service | null> {
    const [rows] = await pool.query<Service[]>(
      "SELECT * FROM services WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  },

  async create(data: Partial<Service>): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO services (name, description, category, unit_price) VALUES (?, ?, ?, ?)",
      [data.name, data.description, data.category, data.unit_price],
    );
    return result.insertId;
  },

  async update(id: number, data: Partial<Service>): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE services SET name = ?, description = ?, category = ?, unit_price = ? WHERE id = ?",
      [data.name, data.description, data.category, data.unit_price, id],
    );
    return result.affectedRows > 0;
  },

  async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE services SET is_active = FALSE WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  },

  async getCategories(): Promise<string[]> {
    const [rows] = await pool.query<Service[]>(
      "SELECT DISTINCT category FROM services WHERE is_active = TRUE ORDER BY category",
    );
    return rows.map((r) => r.category!).filter(Boolean);
  },
};
