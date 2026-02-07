import { doctorModel } from "../models/doctorModel.js";

export const doctorService = {
  async getAll(params: {
    search?: string;
    specialization?: string;
    page?: number;
    limit?: number;
  }) {
    return doctorModel.findAll(params);
  },

  async getById(id: number) {
    const doctor = await doctorModel.findById(id);
    if (!doctor) throw new Error("Doctor not found");
    return doctor;
  },

  async create(data: {
    first_name: string;
    last_name: string;
    specialization: string;
    phone?: string;
    email?: string;
    license_number?: string;
    user_id?: number;
  }) {
    const id = await doctorModel.create(data as never);
    return doctorModel.findById(id);
  },

  async update(
    id: number,
    data: {
      first_name: string;
      last_name: string;
      specialization: string;
      phone?: string;
      email?: string;
      license_number?: string;
    },
  ) {
    const existing = await doctorModel.findById(id);
    if (!existing) throw new Error("Doctor not found");
    await doctorModel.update(id, data as never);
    return doctorModel.findById(id);
  },

  async delete(id: number) {
    const existing = await doctorModel.findById(id);
    if (!existing) throw new Error("Doctor not found");
    return doctorModel.delete(id);
  },

  async getSpecializations() {
    return doctorModel.getSpecializations();
  },
};
