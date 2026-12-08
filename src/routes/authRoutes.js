import { Router } from "express";
import { register, login, getCurrentUser } from "../controllers/authController.js";
import { loginValidation, registerValidation } from "../validators/authValidators.js";
import { validateRequest } from "../middleware/validationMiddleware.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", registerValidation, validateRequest, register);

router.post("/login", loginValidation, validateRequest, login);

router.get("/me", requireAuth, getCurrentUser);

export default router;
