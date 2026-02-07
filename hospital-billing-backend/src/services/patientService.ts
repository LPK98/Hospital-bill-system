import { patientModel } from "../models/patientModel.js";

export const patientService = {
  async getAll(params: { search?: string; page?: number; limit?: number }) {
    return patientModel.findAll(params);
  },

  async getById(id: number) {
    const patient = await patientModel.findById(id);
    if (!patient) throw new Error("Patient not found");
    return patient;
  },

  async create(data: {
    first_name: string;
    last_name: string;
    date_of_birth: string;
    gender: string;
    phone: string;
    email?: string;
    address?: string;
    blood_group?: string;
  }) {
    const id = await patientModel.create(data as never);
    return patientModel.findById(id);
  },

  async update(
    id: number,
    data: {
      first_name: string;
      last_name: string;
      date_of_birth: string;
      gender: string;
      phone: string;
      email?: string;
      address?: string;
      blood_group?: string;
    },
  ) {
    const existing = await patientModel.findById(id);
    if (!existing) throw new Error("Patient not found");
    await patientModel.update(id, data as never);
    return patientModel.findById(id);
  },

  async delete(id: number) {
    const existing = await patientModel.findById(id);
    if (!existing) throw new Error("Patient not found");
    return patientModel.delete(id);
  },
};
