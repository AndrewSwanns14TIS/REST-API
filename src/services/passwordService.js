import bcrypt from "bcryptjs";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(passwordHash, password) {
  return bcrypt.compare(password, passwordHash);
}
