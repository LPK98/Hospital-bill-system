import { Request, Response } from "express";
import { patientService } from "../services/patientService.js";

export const patientController = {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { search, page, limit } = req.query;
      const result = await patientService.getAll({
        search: search as string,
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
        error instanceof Error ? error.message : "Failed to fetch patients";
      res.status(500).json({ success: false, message });
    }
  },

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const patient = await patientService.getById(parseInt(req.params.id));
      res.json({ success: true, data: patient });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Patient not found";
      res.status(404).json({ success: false, message });
    }
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const patient = await patientService.create(req.body);
      res.status(201).json({ success: true, data: patient });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create patient";
      res.status(400).json({ success: false, message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const patient = await patientService.update(
        parseInt(req.params.id),
        req.body,
      );
      res.json({ success: true, data: patient });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update patient";
      res.status(400).json({ success: false, message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await patientService.delete(parseInt(req.params.id));
      res.json({ success: true, message: "Patient deleted successfully" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete patient";
      res.status(400).json({ success: false, message });
    }
  },
};
