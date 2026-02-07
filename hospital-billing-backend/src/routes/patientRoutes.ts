import { Router } from "express";
import { patientController } from "../controllers/patientController.js";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { z } from "zod";

const router = Router();

const patientSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  date_of_birth: z.string(),
  gender: z.enum(["Male", "Female", "Other"]),
  phone: z.string().min(1).max(20),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  blood_group: z.string().max(5).optional(),
});

router.use(authMiddleware);
router.use(authorize("admin", "receptionist", "doctor"));
router.get("/", patientController.getAll);
router.get("/:id", patientController.getById);
router.post("/", validateRequest(patientSchema), patientController.create);
router.put("/:id", validateRequest(patientSchema), patientController.update);
router.delete("/:id", patientController.delete);

export default router;
