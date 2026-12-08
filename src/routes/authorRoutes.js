import { Router } from "express";
import {
  getAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} from "../controllers/authorController.js";
import {
  createAuthorValidation,
  updateAuthorValidation,
  authorIdValidation,
} from "../validators/authorValidators.js";
import { requireAnyOf, validateRequest } from "../middleware/validationMiddleware.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getAuthors);

router.get("/:id", authorIdValidation, validateRequest, getAuthorById);

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createAuthorValidation,
  validateRequest,
  createAuthor
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateAuthorValidation,
  validateRequest,
  requireAnyOf(["name", "country", "birthYear"]),
  updateAuthor
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  authorIdValidation,
  validateRequest,
  deleteAuthor
);

export default router;
