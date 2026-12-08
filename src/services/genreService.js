import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function getAllGenres() {
  return prisma.genre.findMany({
    select: {
      id: true,
      name: true,
      _count: { select: { books: true } },
    },
    orderBy: { id: "asc" },
  });
}

export async function findGenreById(id) {
  return prisma.genre.findUnique({
    where: { id },
    include: { books: { orderBy: { id: "asc" } } },
  });
}

export async function addGenre(name) {
  return prisma.genre.create({ data: { name } });
}

export async function updateGenreById(id, changes) {
  const existing = await prisma.genre.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.genre.update({
    where: { id },
    data: changes,
  });
}

export async function deleteGenreById(id) {
  const existing = await prisma.genre.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } },
  });
  if (!existing) return null;

  if (existing._count.books > 0) {
    throw new AppError("Cannot delete genre: genre has books", 409);
  }

  return prisma.genre.delete({ where: { id } });
}
