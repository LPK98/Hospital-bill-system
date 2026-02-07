import { serviceModel } from "../models/serviceModel.js";

export const serviceService = {
  async getAll(params: {
    search?: string;
    category?: string;
    page?: number;
    limit?: number;
  }) {
    return serviceModel.findAll(params);
  },

  async getAllActive() {
    return serviceModel.findAllActive();
  },

  async getById(id: number) {
    const service = await serviceModel.findById(id);
    if (!service) throw new Error("Service not found");
    return service;
  },

  async create(data: {
    name: string;
    description?: string;
    category?: string;
    unit_price: number;
  }) {
    const id = await serviceModel.create(data as never);
    return serviceModel.findById(id);
  },

  async update(
    id: number,
    data: {
      name: string;
      description?: string;
      category?: string;
      unit_price: number;
    },
  ) {
    const existing = await serviceModel.findById(id);
    if (!existing) throw new Error("Service not found");
    await serviceModel.update(id, data as never);
    return serviceModel.findById(id);
  },

  async delete(id: number) {
    const existing = await serviceModel.findById(id);
    if (!existing) throw new Error("Service not found");
    return serviceModel.delete(id);
  },

  async getCategories() {
    return serviceModel.getCategories();
  },
};
