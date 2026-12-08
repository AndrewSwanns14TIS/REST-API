import { Router } from "express";
import {
  getGenres,
  getGenreById,
  createGenre,
  updateGenre,
  deleteGenre,
} from "../controllers/genreController.js";
import {
  createGenreValidation,
  updateGenreValidation,
  genreIdValidation,
} from "../validators/genreValidators.js";
import { requireAnyOf, validateRequest } from "../middleware/validationMiddleware.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getGenres);

router.get("/:id", genreIdValidation, validateRequest, getGenreById);

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createGenreValidation,
  validateRequest,
  createGenre
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateGenreValidation,
  validateRequest,
  requireAnyOf(["name"]),
  updateGenre
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  genreIdValidation,
  validateRequest,
  deleteGenre
);

export default router;
