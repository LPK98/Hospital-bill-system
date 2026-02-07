import { Router } from "express";
import { billController } from "../controllers/billController.js";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { z } from "zod";

const router = Router();

const billItemSchema = z.object({
  service_id: z.number().int().positive(),
  description: z.string().optional(),
  quantity: z.number().int().positive(),
  unit_price: z.number().positive(),
});

const billSchema = z.object({
  patient_id: z.number().int().positive(),
  doctor_id: z.number().int().positive().optional(),
  bill_date: z.string().optional(),
  due_date: z.string().optional(),
  tax_percent: z.number().min(0).max(100).default(0),
  discount: z.number().min(0).default(0),
  notes: z.string().optional(),
  items: z.array(billItemSchema).min(1),
});

const statusSchema = z.object({
  status: z.enum(["draft", "issued", "paid", "partially_paid", "cancelled"]),
  amount_paid: z.number().min(0).optional(),
});

router.use(authMiddleware);
router.use(authorize("admin", "receptionist", "doctor"));
router.get("/dashboard", billController.getDashboardStats);
router.get("/", billController.getAll);
router.get("/:id", billController.getById);
router.post("/", validateRequest(billSchema), billController.create);
router.put("/:id", validateRequest(billSchema), billController.update);
router.patch(
  "/:id/status",
  validateRequest(statusSchema),
  billController.updateStatus,
);
router.delete("/:id", billController.delete);

export default router;
