import { Router } from "express";
import { serviceController } from "../controllers/serviceController.js";
import { authMiddleware, authorize } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { z } from "zod";

const router = Router();

const serviceSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  category: z.string().max(100).optional(),
  unit_price: z.number().positive(),
});

router.use(authMiddleware);
router.use(authorize("admin", "receptionist", "doctor"));
router.get("/categories", serviceController.getCategories);
router.get("/active", serviceController.getAllActive);
router.get("/", serviceController.getAll);
router.get("/:id", serviceController.getById);
router.post("/", validateRequest(serviceSchema), serviceController.create);
router.put("/:id", validateRequest(serviceSchema), serviceController.update);
router.delete("/:id", serviceController.delete);

export default router;
