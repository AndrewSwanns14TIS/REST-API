import { validationResult } from "express-validator";

// Должен стоять в цепочке после всех проверок express-validator
export function validateRequest(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.array(),
    });
  }

  next();
}

// проверяет что передано хотя бы одно поле
export function requireAnyOf(fields) {
  return function (req, res, next) {
    const provided = fields.some((field) => req.body[field] !== undefined);

    if (!provided) {
      return res.status(400).json({
        error: `At least one of fields must be provided: ${fields.join(", ")}`,
      });
    }

    next();
  };
}
