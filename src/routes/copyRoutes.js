import { Router } from "express";
import {
  getCopies,
  getCopyById,
  createCopy,
  updateCopy,
  deleteCopy,
  issueCopy,
  returnCopy,
} from "../controllers/copyController.js";
import {
  createCopyValidation,
  updateCopyValidation,
  copyIdValidation,
} from "../validators/copyValidators.js";
import { requireAnyOf, validateRequest } from "../middleware/validationMiddleware.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getCopies);

router.get("/:id", copyIdValidation, validateRequest, getCopyById);

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createCopyValidation,
  validateRequest,
  createCopy
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateCopyValidation,
  validateRequest,
  requireAnyOf(["bookId", "inventoryCode", "status"]),
  updateCopy
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  copyIdValidation,
  validateRequest,
  deleteCopy
);

router.post("/:id/issue", requireAuth, copyIdValidation, validateRequest, issueCopy);

router.post("/:id/return", requireAuth, copyIdValidation, validateRequest, returnCopy);

export default router;
