import { Router } from "express";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import pool from "../config/db.js";
import { RowDataPacket } from "mysql2";
import { Request, Response } from "express";

const router = Router();
router.use(authMiddleware);
router.use(authorize("doctor"));

// GET /api/me/doctor/profile — doctor's own profile
router.get("/profile", async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.doctorId;
    if (!doctorId) {
      res
        .status(400)
        .json({ success: false, message: "No linked doctor profile" });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM doctors WHERE id = ?",
      [doctorId],
    );
    if (!rows[0]) {
      res.status(404).json({ success: false, message: "Doctor not found" });
      return;
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/doctor/patients — patients this doctor has treated (via bills)
router.get("/patients", async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.doctorId;
    if (!doctorId) {
      res
        .status(400)
        .json({ success: false, message: "No linked doctor profile" });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DISTINCT p.*
       FROM patients p
       JOIN bills b ON b.patient_id = p.id
       WHERE b.doctor_id = ?
       ORDER BY p.last_name, p.first_name`,
      [doctorId],
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/doctor/bills — bills assigned to this doctor
router.get("/bills", async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.doctorId;
    if (!doctorId) {
      res
        .status(400)
        .json({ success: false, message: "No linked doctor profile" });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT b.*, p.first_name AS patient_first_name, p.last_name AS patient_last_name
       FROM bills b
       JOIN patients p ON p.id = b.patient_id
       WHERE b.doctor_id = ?
       ORDER BY b.bill_date DESC`,
      [doctorId],
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

// GET /api/me/doctor/stats — dashboard stats for logged-in doctor
router.get("/stats", async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.doctorId;
    if (!doctorId) {
      res
        .status(400)
        .json({ success: false, message: "No linked doctor profile" });
      return;
    }
    const [[patientCount]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(DISTINCT b.patient_id) AS total
       FROM bills b WHERE b.doctor_id = ?`,
      [doctorId],
    );
    const [[billStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS totalBills,
              COALESCE(SUM(total_amount), 0) AS totalRevenue,
              SUM(CASE WHEN status IN ('issued','partially_paid') THEN 1 ELSE 0 END) AS pendingBills
       FROM bills WHERE doctor_id = ?`,
      [doctorId],
    );
    const [recentBills] = await pool.query<RowDataPacket[]>(
      `SELECT b.*, p.first_name AS patient_first_name, p.last_name AS patient_last_name
       FROM bills b JOIN patients p ON p.id = b.patient_id
       WHERE b.doctor_id = ?
       ORDER BY b.created_at DESC LIMIT 5`,
      [doctorId],
    );
    res.json({
      success: true,
      data: {
        totalPatients: patientCount.total,
        totalBills: billStats.totalBills,
        totalRevenue: Number(billStats.totalRevenue),
        pendingBills: billStats.pendingBills,
        recentBills,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed";
    res.status(500).json({ success: false, message: msg });
  }
});

export default router;
