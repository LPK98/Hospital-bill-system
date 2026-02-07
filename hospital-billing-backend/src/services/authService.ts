import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { userModel } from "../models/userModel.js";

export const authService = {
  async register(data: {
    username: string;
    email: string;
    password: string;
    role?: string;
  }) {
    const existingEmail = await userModel.findByEmail(data.email);
    if (existingEmail) throw new Error("Email already registered");

    const existingUsername = await userModel.findByUsername(data.username);
    if (existingUsername) throw new Error("Username already taken");

    const password_hash = await bcrypt.hash(data.password, 10);
    const userId = await userModel.create({
      username: data.username,
      email: data.email,
      password_hash,
      role: data.role,
    });

    const token = jwt.sign(
      { userId, role: data.role || "receptionist" },
      env.JWT_SECRET,
      {
        expiresIn: env.JWT_EXPIRES_IN,
      },
    );

    const user = await userModel.findById(userId);
    return { user, token };
  },

  async login(data: { email: string; password: string }) {
    const user = await userModel.findByEmail(data.email);
    if (!user) throw new Error("Invalid email or password");
    if (!user.is_active) throw new Error("Account is deactivated");

    const isValidPassword = await bcrypt.compare(
      data.password,
      user.password_hash,
    );
    if (!isValidPassword) throw new Error("Invalid email or password");

    const payload: Record<string, unknown> = {
      userId: user.id,
      role: user.role,
    };
    if (user.doctor_id) payload.doctorId = user.doctor_id;
    if (user.patient_id) payload.patientId = user.patient_id;

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        doctor_id: user.doctor_id || undefined,
        patient_id: user.patient_id || undefined,
      },
      token,
    };
  },

  async getProfile(userId: number) {
    const user = await userModel.findById(userId);
    if (!user) throw new Error("User not found");
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      created_at: user.created_at,
      updated_at: user.updated_at,
      doctor_id: user.doctor_id || undefined,
      patient_id: user.patient_id || undefined,
    };
  },
};
