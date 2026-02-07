import { Router } from "express";
import { doctorController } from "../controllers/doctorController.js";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { z } from "zod";

const router = Router();

const doctorSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  specialization: z.string().min(1).max(150),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal("")),
  license_number: z.string().max(50).optional(),
  user_id: z.number().optional(),
});

router.use(authMiddleware);
router.use(authorize("admin", "receptionist"));
router.get("/specializations", doctorController.getSpecializations);
router.get("/", doctorController.getAll);
router.get("/:id", doctorController.getById);
router.post("/", validateRequest(doctorSchema), doctorController.create);
router.put("/:id", validateRequest(doctorSchema), doctorController.update);
router.delete("/:id", doctorController.delete);

export default router;
