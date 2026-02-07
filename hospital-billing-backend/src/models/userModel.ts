import pool from "../config/db.js";
import { User } from "../types/index.js";
import { ResultSetHeader, RowDataPacket } from "mysql2";

interface UserWithLinked extends RowDataPacket {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  doctor_id: number | null;
  patient_id: number | null;
}

export const userModel = {
  async findByEmail(email: string): Promise<UserWithLinked | null> {
    const [rows] = await pool.query<UserWithLinked[]>(
      `SELECT u.*, d.id AS doctor_id, p.id AS patient_id
       FROM users u
       LEFT JOIN doctors  d ON d.user_id = u.id
       LEFT JOIN patients p ON p.user_id = u.id
       WHERE u.email = ?`,
      [email],
    );
    return rows[0] || null;
  },

  async findByUsername(username: string): Promise<User | null> {
    const [rows] = await pool.query<User[]>(
      "SELECT * FROM users WHERE username = ?",
      [username],
    );
    return rows[0] || null;
  },

  async findById(id: number): Promise<UserWithLinked | null> {
    const [rows] = await pool.query<UserWithLinked[]>(
      `SELECT u.id, u.username, u.email, u.role, u.is_active, u.created_at, u.updated_at,
              d.id AS doctor_id, p.id AS patient_id
       FROM users u
       LEFT JOIN doctors  d ON d.user_id = u.id
       LEFT JOIN patients p ON p.user_id = u.id
       WHERE u.id = ?`,
      [id],
    );
    return rows[0] || null;
  },

  async create(data: {
    username: string;
    email: string;
    password_hash: string;
    role?: string;
  }): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [
        data.username,
        data.email,
        data.password_hash,
        data.role || "receptionist",
      ],
    );
    return result.insertId;
  },

  async findAll(): Promise<User[]> {
    const [rows] = await pool.query<User[]>(
      "SELECT id, username, email, role, is_active, created_at FROM users ORDER BY created_at DESC",
    );
    return rows;
  },
};
