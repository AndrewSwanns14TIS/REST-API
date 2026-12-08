import { body, param } from "express-validator";

const COPY_STATUSES = ["available", "issued", "lost"];

const bookIdRule = (chain) =>
  chain
    .isInt({ min: 1 })
    .withMessage("bookId must be a positive integer")
    .toInt();

const inventoryCodeRule = (chain) =>
  chain
    .isString()
    .withMessage("inventoryCode must be a string")
    .bail()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("inventoryCode length must be 1..50");

const statusRule = (chain) =>
  chain
    .isString()
    .withMessage("status must be a string")
    .bail()
    .isIn(COPY_STATUSES)
    .withMessage(`status must be one of: ${COPY_STATUSES.join(", ")}`);

export const copyIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("id must be a positive integer")
    .toInt(),
];

export const createCopyValidation = [
  bookIdRule(body("bookId")),
  inventoryCodeRule(body("inventoryCode")),
];

export const updateCopyValidation = [
  ...copyIdValidation,
  bookIdRule(body("bookId").optional()),
  inventoryCodeRule(body("inventoryCode").optional()),
  statusRule(body("status").optional()),
];
