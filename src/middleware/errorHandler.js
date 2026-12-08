import { AppError } from "../utils/AppError.js";

export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ error: error.message });
  }

  // Ошибки Prisma
  if (error.code === "P2002") {
    return res.status(409).json({ error: "Record with such unique value already exists" });
  }
  if (error.code === "P2003") {
    return res.status(409).json({ error: "Cannot delete or update: record is referenced by other records" });
  }
  if (error.code === "P2025") {
    return res.status(404).json({ error: "Record not found" });
  }

  // Некорректный JSON в теле запроса
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  console.error(error);

  res.status(500).json({ error: "Internal server error" });
}
