import { Router } from "express";
import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";
import {
  createBookValidation,
  updateBookValidation,
  bookIdValidation,
  bookQueryValidation,
} from "../validators/bookValidators.js";
import { requireAnyOf, validateRequest } from "../middleware/validationMiddleware.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", bookQueryValidation, validateRequest, getBooks);

router.get("/:id", bookIdValidation, validateRequest, getBookById);

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createBookValidation,
  validateRequest,
  createBook
);

router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  updateBookValidation,
  validateRequest,
  requireAnyOf(["title", "authorId", "genreId", "issueYear", "description"]),
  updateBook
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  bookIdValidation,
  validateRequest,
  deleteBook
);

export default router;
