import { body } from "express-validator";

export const registerValidation = [
  body("name")
    .isString()
    .withMessage("name must be a string")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("name length must be 2..100"),
  body("email")
    .isString()
    .withMessage("email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("email must be a valid email address")
    .bail()
    .isLength({ max: 150 })
    .withMessage("email length must be at most 150")
    .toLowerCase(),
  body("password")
    .isString()
    .withMessage("password must be a string")
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("password length must be 8..128"),
];

export const loginValidation = [
  body("email")
    .isString()
    .withMessage("email must be a string")
    .bail()
    .trim()
    .isEmail()
    .withMessage("email must be a valid email address")
    .toLowerCase(),
  body("password")
    .isString()
    .withMessage("password must be a string")
    .bail()
    .isLength({ min: 1, max: 128 })
    .withMessage("password length must be 1..128"),
];
