import { Router } from "express";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import pool from "../config/db.js";
import { RowDataPacket } from "mysql2";
import { Request, Response } from "express";

const router = Router();
router.use(authMiddleware);
router.use(authorize("patient"));

// GET /api/me/patient/profile — patient's own profile
router.get("/profile", async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.patientId;
    if (!patientId) {
      res
        .status(400)
        .json({ success: false, message: "No linked patient profile" });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM patients WHERE id = ?",
      [patientId],
    );
    if (!rows[0]) {
      res.status(404).json({ success: false, message: "Patient not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/patient/bills — patient's own bills
router.get("/bills", async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.patientId;
    if (!patientId) {
      res
        .status(400)
        .json({ success: false, message: "No linked patient profile" });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT b.*,
              d.first_name AS doctor_first_name, d.last_name AS doctor_last_name
       FROM bills b
       LEFT JOIN doctors d ON d.id = b.doctor_id
       WHERE b.patient_id = ?
       ORDER BY b.bill_date DESC`,
      [patientId],
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/patient/bills/:id — single bill detail
router.get("/bills/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.patientId;
    if (!patientId) {
      res
        .status(400)
        .json({ success: false, message: "No linked patient profile" });
      return;
    }
    const [bills] = await pool.query<RowDataPacket[]>(
      `SELECT b.*,
              d.first_name AS doctor_first_name, d.last_name AS doctor_last_name,
              p.first_name AS patient_first_name, p.last_name AS patient_last_name
       FROM bills b
       LEFT JOIN doctors  d ON d.id = b.doctor_id
       JOIN      patients p ON p.id = b.patient_id
       WHERE b.id = ? AND b.patient_id = ?`,
      [req.params.id, patientId],
    );
    if (!bills[0]) {
      res.status(404).json({ success: false, message: "Bill not found" });
      return;
    }
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT bi.*, s.name AS service_name
       FROM bill_items bi
       JOIN services s ON s.id = bi.service_id
       WHERE bi.bill_id = ?`,
      [req.params.id],
    );
    res.json({ success: true, data: { ...bills[0], items } });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/patient/stats — dashboard stats for logged-in patient
router.get("/stats", async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.patientId;
    if (!patientId) {
      res
        .status(400)
        .json({ success: false, message: "No linked patient profile" });
      return;
    }
    const [[stats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS totalBills,
              COALESCE(SUM(total_amount), 0) AS totalAmount,
              COALESCE(SUM(amount_paid), 0) AS totalPaid,
              COALESCE(SUM(total_amount) - SUM(amount_paid), 0) AS totalDue,
              SUM(CASE WHEN status IN ('issued','partially_paid') THEN 1 ELSE 0 END) AS pendingBills
       FROM bills WHERE patient_id = ?`,
      [patientId],
    );
    const [recentBills] = await pool.query<RowDataPacket[]>(
      `SELECT b.*, d.first_name AS doctor_first_name, d.last_name AS doctor_last_name
       FROM bills b
       LEFT JOIN doctors d ON d.id = b.doctor_id
       WHERE b.patient_id = ?
       ORDER BY b.created_at DESC LIMIT 5`,
      [patientId],
    );
    res.json({
      success: true,
      data: {
        totalBills: stats.totalBills,
        totalAmount: Number(stats.totalAmount),
        totalPaid: Number(stats.totalPaid),
        totalDue: Number(stats.totalDue),
        pendingBills: stats.pendingBills,
        recentBills,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

export default router;
