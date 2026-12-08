import { body, param } from "express-validator";

const nameRule = (chain) =>
  chain
    .isString()
    .withMessage("name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("name length must be 2..100");

export const genreIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("id must be a positive integer")
    .toInt(),
];

export const createGenreValidation = [nameRule(body("name"))];

export const updateGenreValidation = [
  ...genreIdValidation,
  nameRule(body("name").optional()),
];
