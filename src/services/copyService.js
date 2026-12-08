import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

const bookShort = { select: { id: true, title: true } };

export async function getAllCopies() {
  return prisma.bookCopy.findMany({
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      issuedAt: true,
      book: bookShort,
      issuedTo: { select: { id: true, name: true } },
    },
    orderBy: { id: "asc" },
  });
}

export async function findCopyById(id) {
  return prisma.bookCopy.findUnique({
    where: { id },
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      issuedAt: true,
      book: bookShort,
      issuedTo: { select: { id: true, name: true } },
    },
  });
}

export async function addCopy(data) {
  return prisma.bookCopy.create({
    data: {
      inventoryCode: data.inventoryCode,
      bookId: data.bookId,
    },
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      book: bookShort,
    },
  });
}

export async function updateCopyById(id, changes) {
  const existing = await prisma.bookCopy.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.bookCopy.update({
    where: { id },
    data: changes,
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      issuedAt: true,
      book: bookShort,
      issuedTo: { select: { id: true, name: true } },
    },
  });
}

export async function deleteCopyById(id) {
  const existing = await prisma.bookCopy.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.bookCopy.delete({ where: { id } });
}

// Выдача экземпляра на руки текущему пользователю (userId берётся из JWT)
export async function issueCopyById(id, userId) {
  const copy = await prisma.bookCopy.findUnique({ where: { id } });

  if (!copy) {
    throw new AppError("Copy not found", 404);
  }

  if (copy.status !== "available") {
    throw new AppError("Copy is not available for issuing", 409);
  }

  return prisma.bookCopy.update({
    where: { id },
    data: {
      status: "issued",
      issuedToUserId: userId,
      issuedAt: new Date(),
    },
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      issuedAt: true,
      book: bookShort,
    },
  });
}

// Возврат экземпляра: разрешён владельцу или администратору
export async function returnCopyById(id, user) {
  const copy = await prisma.bookCopy.findUnique({ where: { id } });

  if (!copy) {
    throw new AppError("Copy not found", 404);
  }

  if (copy.status !== "issued") {
    throw new AppError("Copy is not issued", 409);
  }

  if (copy.issuedToUserId !== user.id && user.role !== "admin") {
    throw new AppError("You can return only copies issued to you", 403);
  }

  return prisma.bookCopy.update({
    where: { id },
    data: {
      status: "available",
      issuedToUserId: null,
      issuedAt: null,
    },
    select: {
      id: true,
      inventoryCode: true,
      status: true,
      book: bookShort,
    },
  });
}
