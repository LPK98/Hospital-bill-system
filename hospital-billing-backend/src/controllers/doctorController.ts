import { Request, Response } from "express";
import { doctorService } from "../services/doctorService.js";

export const doctorController = {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { search, specialization, page, limit } = req.query;
      const result = await doctorService.getAll({
        search: search as string,
        specialization: specialization as string,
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
        error instanceof Error ? error.message : "Failed to fetch doctors";
      res.status(500).json({ success: false, message });
    }
  },

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const doctor = await doctorService.getById(parseInt(req.params.id));
      res.json({ success: true, data: doctor });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Doctor not found";
      res.status(404).json({ success: false, message });
    }
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const doctor = await doctorService.create(req.body);
      res.status(201).json({ success: true, data: doctor });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create doctor";
      res.status(400).json({ success: false, message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const doctor = await doctorService.update(
        parseInt(req.params.id),
        req.body,
      );
      res.json({ success: true, data: doctor });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update doctor";
      res.status(400).json({ success: false, message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await doctorService.delete(parseInt(req.params.id));
      res.json({ success: true, message: "Doctor deleted successfully" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete doctor";
      res.status(400).json({ success: false, message });
    }
  },

  async getSpecializations(_req: Request, res: Response): Promise<void> {
    try {
      const specializations = await doctorService.getSpecializations();
      res.json({ success: true, data: specializations });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch specializations";
      res.status(500).json({ success: false, message });
    }
  },
};
