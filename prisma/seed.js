import { prisma } from "../src/config/prisma.js";
import { hashPassword } from "../src/services/passwordService.js";

async function main() {
  // Жанры
  const novel = await prisma.genre.upsert({
    where: { name: "Роман" },
    update: {},
    create: { name: "Роман" },
  });

  const poetry = await prisma.genre.upsert({
    where: { name: "Поэзия" },
    update: {},
    create: { name: "Поэзия" },
  });

  const fantasy = await prisma.genre.upsert({
    where: { name: "Фэнтези" },
    update: {},
    create: { name: "Фэнтези" },
  });

  // Авторы
  let auezov = await prisma.author.findFirst({ where: { name: "Мухтар Ауэзов" } });
  if (!auezov) {
    auezov = await prisma.author.create({
      data: { name: "Мухтар Ауэзов", country: "Казахстан", birthYear: 1897 },
    });
  }

  let pushkin = await prisma.author.findFirst({ where: { name: "Александр Пушкин" } });
  if (!pushkin) {
    pushkin = await prisma.author.create({
      data: { name: "Александр Пушкин", country: "Россия", birthYear: 1799 },
    });
  }

  let rowling = await prisma.author.findFirst({ where: { name: "Джоан Роулинг" } });
  if (!rowling) {
    rowling = await prisma.author.create({
      data: { name: "Джоан Роулинг", country: "Великобритания", birthYear: 1965 },
    });
  }

  // Книги
  let abayWay = await prisma.book.findFirst({ where: { title: "Путь Абая" } });
  if (!abayWay) {
    abayWay = await prisma.book.create({
      data: {
        title: "Путь Абая",
        issueYear: 1942,
        description: "Роман-эпопея о жизни Абая Кунанбаева",
        authorId: auezov.id,
        genreId: novel.id,
      },
    });
  }

  let onegin = await prisma.book.findFirst({ where: { title: "Евгений Онегин" } });
  if (!onegin) {
    onegin = await prisma.book.create({
      data: {
        title: "Евгений Онегин",
        issueYear: 1833,
        description: "Роман в стихах",
        authorId: pushkin.id,
        genreId: poetry.id,
      },
    });
  }

  let potter = await prisma.book.findFirst({
    where: { title: "Гарри Поттер и философский камень" },
  });
  if (!potter) {
    potter = await prisma.book.create({
      data: {
        title: "Гарри Поттер и философский камень",
        issueYear: 1997,
        description: "Первая книга о юном волшебнике",
        authorId: rowling.id,
        genreId: fantasy.id,
      },
    });
  }

  // Экземпляры книг 
  const copy1 = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0001" },
    update: {},
    create: { inventoryCode: "KB-0001", bookId: abayWay.id },
  });

  const copy2 = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0002" },
    update: {},
    create: { inventoryCode: "KB-0002", bookId: abayWay.id },
  });

  const copy3 = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0003" },
    update: {},
    create: { inventoryCode: "KB-0003", bookId: onegin.id },
  });

  const copy4 = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0004" },
    update: {},
    create: {
      inventoryCode: "KB-0004",
      bookId: onegin.id,
      status: "lost",
    },
  });

  const copy5 = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0005" },
    update: {},
    create: { inventoryCode: "KB-0005", bookId: potter.id },
  });

  // Пользователи: администратор и обычный пользователь
  const adminPasswordHash = await hashPassword("Admin12345!");
  const admin = await prisma.user.upsert({
    where: { email: "admin@library.kz" },
    update: { passwordHash: adminPasswordHash },
    create: {
      name: "Библиотекарь",
      email: "admin@library.kz",
      passwordHash: adminPasswordHash,
      role: "admin",
    },
  });

  const userPasswordHash = await hashPassword("User12345!");
  const reader = await prisma.user.upsert({
    where: { email: "user@library.kz" },
    update: { passwordHash: userPasswordHash },
    create: {
      name: "Студент",
      email: "user@library.kz",
      passwordHash: userPasswordHash,
      role: "user",
    },
  });

  // Один экземпляр выдан обычному пользователю (для проверки возврата)
  const issuedCopy = await prisma.bookCopy.upsert({
    where: { inventoryCode: "KB-0006" },
    update: {},
    create: {
      inventoryCode: "KB-0006",
      bookId: potter.id,
      status: "issued",
      issuedToUserId: reader.id,
      issuedAt: new Date(),
    },
  });

  console.log({
    genres: [novel, poetry, fantasy].map((g) => g.name),
    authors: [auezov, pushkin, rowling].map((a) => a.name),
    books: [abayWay, onegin, potter].map((b) => b.title),
    copies: [copy1, copy2, copy3, copy4, copy5, issuedCopy].map((c) => c.inventoryCode),
    admin: { id: admin.id, email: admin.email, role: admin.role },
    reader: { id: reader.id, email: reader.email, role: reader.role },
  });
}

main()
  .catch((error) => {
    console.error("Ошибка заполнения БД:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
