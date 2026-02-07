import { Request, Response } from "express";
import { serviceService } from "../services/serviceService.js";

export const serviceController = {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { search, category, page, limit } = req.query;
      const result = await serviceService.getAll({
        search: search as string,
        category: category as string,
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 10,
      });
      res.json({
        success: true,
        data: result.rows,
        pagination: {
          page: page ? parseInt(page as string) : 1,
          limit: limit ? parseInt(limit as string) : 10,
          total: result.total,
          totalPages: Math.ceil(
            result.total / (limit ? parseInt(limit as string) : 10),
          ),
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch services";
      res.status(500).json({ success: false, message });
    }
  },

  async getAllActive(_req: Request, res: Response): Promise<void> {
    try {
      const services = await serviceService.getAllActive();
      res.json({ success: true, data: services });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch services";
      res.status(500).json({ success: false, message });
    }
  },

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const service = await serviceService.getById(parseInt(req.params.id));
      res.json({ success: true, data: service });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Service not found";
      res.status(404).json({ success: false, message });
    }
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const service = await serviceService.create(req.body);
      res.status(201).json({ success: true, data: service });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create service";
      res.status(400).json({ success: false, message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const service = await serviceService.update(
        parseInt(req.params.id),
        req.body,
      );
      res.json({ success: true, data: service });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update service";
      res.status(400).json({ success: false, message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await serviceService.delete(parseInt(req.params.id));
      res.json({ success: true, message: "Service deactivated successfully" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete service";
      res.status(400).json({ success: false, message });
    }
  },

  async getCategories(_req: Request, res: Response): Promise<void> {
    try {
      const categories = await serviceService.getCategories();
      res.json({ success: true, data: categories });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch categories";
      res.status(500).json({ success: false, message });
    }
  },
};
