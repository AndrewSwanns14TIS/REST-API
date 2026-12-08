import express from "express";
import { prisma } from "./config/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import authorRoutes from "./routes/authorRoutes.js";
import genreRoutes from "./routes/genreRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import copyRoutes from "./routes/copyRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const requiredEnv = ["DATABASE_URL", "JWT_SECRET"];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);

if (missingEnv.length > 0) {
  console.error("Не заданы переменные окружения:", missingEnv.join(", "));
  process.exit(1);
}

const app = express();

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.send("Library API работает. Основные маршруты: /api/auth, /api/authors, /api/genres, /api/books, /api/copies");
});

app.use("/api/auth", authRoutes);
app.use("/api/authors", authorRoutes);
app.use("/api/genres", genreRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/copies", copyRoutes);

app.use(errorHandler);

const port = Number(process.env.PORT || 3000);

try {
  await prisma.$queryRaw`SELECT 1`;
  console.log("Подключение к PostgreSQL успешно");

  app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:${port}`);
  });
} catch (error) {
  console.error("Ошибка подключения к PostgreSQL:", error.message);
  process.exit(1);
}
