import { Request, Response } from "express";
import { billService } from "../services/billService.js";

export const billController = {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { search, status, page, limit } = req.query;
      const result = await billService.getAll({
        search: search as string,
        status: status as string,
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
        error instanceof Error ? error.message : "Failed to fetch bills";
      res.status(500).json({ success: false, message });
    }
  },

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const bill = await billService.getById(parseInt(req.params.id));
      res.json({ success: true, data: bill });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Bill not found";
      res.status(404).json({ success: false, message });
    }
  },

  async create(req: Request, res: Response): Promise<void> {
    try {
      const bill = await billService.create({
        ...req.body,
        created_by: req.user?.userId,
      });
      res.status(201).json({ success: true, data: bill });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create bill";
      res.status(400).json({ success: false, message });
    }
  },

  async update(req: Request, res: Response): Promise<void> {
    try {
      const bill = await billService.update(parseInt(req.params.id), req.body);
      res.json({ success: true, data: bill });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update bill";
      res.status(400).json({ success: false, message });
    }
  },

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { status, amount_paid } = req.body;
      const bill = await billService.updateStatus(
        parseInt(req.params.id),
        status,
        amount_paid,
      );
      res.json({ success: true, data: bill });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update bill status";
      res.status(400).json({ success: false, message });
    }
  },

  async delete(req: Request, res: Response): Promise<void> {
    try {
      await billService.delete(parseInt(req.params.id));
      res.json({ success: true, message: "Bill deleted successfully" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete bill";
      res.status(400).json({ success: false, message });
    }
  },

  async getDashboardStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await billService.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to fetch dashboard stats";
      res.status(500).json({ success: false, message });
    }
  },
};
