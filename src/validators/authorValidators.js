import { body, param } from "express-validator";

const nameRule = (chain) =>
  chain
    .isString()
    .withMessage("name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("name length must be 2..150");

const countryRule = (chain) =>
  chain
    .isString()
    .withMessage("country must be a string")
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage("country length must be at most 100");

const birthYearRule = (chain) =>
  chain
    .isInt({ min: 0, max: 2100 })
    .withMessage("birthYear must be a valid year")
    .toInt();

export const authorIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("id must be a positive integer")
    .toInt(),
];

export const createAuthorValidation = [
  nameRule(body("name")),
  countryRule(body("country").optional({ values: "null" })),
  birthYearRule(body("birthYear").optional({ values: "null" })),
];

export const updateAuthorValidation = [
  ...authorIdValidation,
  nameRule(body("name").optional()),
  countryRule(body("country").optional({ values: "null" })),
  birthYearRule(body("birthYear").optional({ values: "null" })),
];
