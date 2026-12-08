import { prisma } from "../config/prisma.js";

const authorShort = { select: { id: true, name: true } };
const genreShort = { select: { id: true, name: true } };

export async function getAllBooks(filters = {}) {
  const where = {};

  if (filters.authorId !== undefined) {
    where.authorId = filters.authorId;
  }

  if (filters.genreId !== undefined) {
    where.genreId = filters.genreId;
  }

  if (filters.available === true) {
    where.copies = { some: { status: "available" } };
  }

  return prisma.book.findMany({
    where,
    include: {
      author: authorShort,
      genre: genreShort,
      _count: { select: { copies: true } },
    },
    orderBy: { id: "asc" },
  });
}

export async function findBookById(id) {
  return prisma.book.findUnique({
    where: { id },
    include: {
      author: true,
      genre: true,
      copies: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          inventoryCode: true,
          status: true,
          issuedAt: true,
        },
      },
    },
  });
}

export async function addBook(data) {
  return prisma.book.create({
    data: {
      title: data.title,
      issueYear: data.issueYear ?? null,
      description: data.description ?? null,
      authorId: data.authorId,
      genreId: data.genreId,
    },
    include: { author: authorShort, genre: genreShort },
  });
}

export async function updateBookById(id, changes) {
  const existing = await prisma.book.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.book.update({
    where: { id },
    data: changes,
    include: { author: authorShort, genre: genreShort },
  });
}

export async function deleteBookById(id) {
  const existing = await prisma.book.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.book.delete({ where: { id } });
}
