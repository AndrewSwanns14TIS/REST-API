import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function getAllAuthors() {
  return prisma.author.findMany({
    select: {
      id: true,
      name: true,
      country: true,
      birthYear: true,
      _count: { select: { books: true } },
    },
    orderBy: { id: "asc" },
  });
}

export async function findAuthorById(id) {
  return prisma.author.findUnique({
    where: { id },
    include: { books: { orderBy: { id: "asc" } } },
  });
}

export async function addAuthor(data) {
  return prisma.author.create({
    data: {
      name: data.name,
      country: data.country ?? null,
      birthYear: data.birthYear ?? null,
    },
  });
}

export async function updateAuthorById(id, changes) {
  const existing = await prisma.author.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.author.update({
    where: { id },
    data: changes,
  });
}

export async function deleteAuthorById(id) {
  const existing = await prisma.author.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } },
  });
  if (!existing) return null;

  if (existing._count.books > 0) {
    throw new AppError("Cannot delete author: author has books", 409);
  }

  return prisma.author.delete({ where: { id } });
}
