import { body, param, query } from "express-validator";

const titleRule = (chain) =>
  chain
    .isString()
    .withMessage("title must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage("title length must be 2..200");

const authorIdRule = (chain) =>
  chain
    .isInt({ min: 1 })
    .withMessage("authorId must be a positive integer")
    .toInt();

const genreIdRule = (chain) =>
  chain
    .isInt({ min: 1 })
    .withMessage("genreId must be a positive integer")
    .toInt();

const issueYearRule = (chain) =>
  chain
    .isInt({ min: 1400, max: 2100 })
    .withMessage("issueYear must be a valid year (1400..2100)")
    .toInt();

const descriptionRule = (chain) =>
  chain
    .isString()
    .withMessage("description must be a string")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("description length must be at most 1000");

export const bookIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("id must be a positive integer")
    .toInt(),
];

// Фильтры списка книг: ?authorId=1&genreId=2&available=true
export const bookQueryValidation = [
  query("authorId").optional().isInt({ min: 1 }).withMessage("authorId must be a positive integer").toInt(),
  query("genreId").optional().isInt({ min: 1 }).withMessage("genreId must be a positive integer").toInt(),
  query("available").optional().isBoolean().withMessage("available must be boolean").toBoolean(),
];

export const createBookValidation = [
  titleRule(body("title")),
  authorIdRule(body("authorId")),
  genreIdRule(body("genreId")),
  issueYearRule(body("issueYear").optional({ values: "null" })),
  descriptionRule(body("description").optional({ values: "null" })),
];

export const updateBookValidation = [
  ...bookIdValidation,
  titleRule(body("title").optional()),
  authorIdRule(body("authorId").optional()),
  genreIdRule(body("genreId").optional()),
  issueYearRule(body("issueYear").optional({ values: "null" })),
  descriptionRule(body("description").optional({ values: "null" })),
];
