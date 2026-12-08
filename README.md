# Library API — REST API для системы управления библиотекой

Курсовая работа по ПМ4 «Разработка браузерных приложений». Тема 1: **Разработка REST API для системы управления библиотекой — учёт книг, авторов, жанров и экземпляров**.

Серверное приложение реализует REST API на Node.js + Express.js + Prisma ORM + PostgreSQL: полный CRUD основной сущности и связанных сущностей, чтение связанных данных, регистрация и вход пользователей с выдачей JWT, разграничение прав гостя, пользователя и администратора, централизованная обработка ошибок.

## Стек технологий

- **JavaScript (ES Modules)**, Node.js 18+
- **Express.js 4** — HTTP-сервер и маршрутизация
- **PostgreSQL** — база данных
- **Prisma ORM 7** — схема БД (`prisma/schema.prisma`), миграции; rust-free клиент подключается через драйвер-адаптер `@prisma/adapter-pg` (пакет `pg`)
- **jsonwebtoken** — выдача и проверка JWT
- **bcryptjs** — хеширование паролей (bcrypt с солью)
- **express-validator** — проверка полей и типов во всех запросах

## Сущности

| Сущность | Таблица | Назначение |
| --- | --- | --- |
| User | `users` | Пользователь системы: имя, уникальный email, хеш пароля, роль `user`/`admin` |
| Author | `authors` | Автор книг: имя, страна, год рождения |
| Genre | `genres` | Жанр: уникальное название |
| Book | `books` | Книга: название, год выпуска, описание, FK на автора и жанр (основная сущность) |
| BookCopy | `book_copies` | Экземпляр книги: уникальный инвентарный номер, статус `available`/`issued`/`lost`, FK на книгу и на пользователя, которому выдан |

## ER-диаграмма

Все таблицы с первичными (PK), внешними (FK) и уникальными (UK) ключами:

```mermaid
erDiagram
    AUTHORS ||--o{ BOOKS : "написал"
    GENRES ||--o{ BOOKS : "относится к"
    BOOKS ||--o{ BOOK_COPIES : "имеет экземпляры"
    USERS ||--o{ BOOK_COPIES : "взял на руки"

    AUTHORS {
        int id PK
        varchar name "2..150 символов"
        varchar country "null"
        int birth_year "null"
    }
    GENRES {
        int id PK
        varchar name UK "2..100 символов"
    }
    BOOKS {
        int id PK
        varchar title "2..200 символов"
        int issue_year "null, 1400..2100"
        varchar description "null"
        int author_id FK
        int genre_id FK
        timestamptz created_at "по умолчанию now()"
    }
    BOOK_COPIES {
        int id PK
        varchar inventory_code UK "инвентарный номер"
        varchar status "available | issued | lost"
        int book_id FK
        int issued_to_user_id FK "null"
        timestamptz issued_at "null"
    }
    USERS {
        int id PK
        varchar name "2..100 символов"
        varchar email UK
        varchar password_hash "bcrypt"
        varchar role "user | admin, по умолчанию user"
    }
```

### Внешние ключи и правила удаления

| Связь | Поле | При удалении родителя | Пояснение |
| --- | --- | --- | --- |
| books → authors | `books.author_id` | `Restrict` | Нельзя удалить автора, у которого есть книги (409) |
| books → genres | `books.genre_id` | `Restrict` | Нельзя удалить жанр, в котором есть книги (409) |
| book_copies → books | `book_copies.book_id` | `Cascade` | При удалении книги её экземпляры удаляются автоматически |
| book_copies → users | `book_copies.issued_to_user_id` | `SetNull` | При удалении пользователя экземпляр просто становится без владельца |

## Структура проекта

```
library-api/
├── package.json              # зависимости и скрипты npm
├── prisma.config.ts          # конфигурация Prisma CLI: схема, миграции, сид, DATABASE_URL
├── .env.example              # образец переменных окружения (без секретов)
├── .gitignore                # node_modules, generated и .env не публикуются
├── README.md                 # этот файл (документация + ER-диаграмма)
├── generated/                # сгенерированный клиент Prisma (создаётся командой prisma generate, не публикуется)
├── prisma/
│   ├── schema.prisma         # описание таблиц БД (Prisma ORM)
│   ├── migrations/           # SQL-миграции для создания структуры БД
│   └── seed.js               # тестовые данные (жанры, авторы, книги, пользователи)
└── src/
    ├── app.js                # точка входа: настройка Express и запуск сервера
    ├── config/
    │   └── prisma.js         # единственный экземпляр PrismaClient (Prisma 7, адаптер @prisma/adapter-pg)
    ├── controllers/          # обработчики: принимают запрос, вызывают сервис, формируют ответ
    │   ├── authController.js
    │   ├── authorController.js
    │   ├── genreController.js
    │   ├── bookController.js
    │   └── copyController.js
    ├── services/             # бизнес-логика и работа с БД через Prisma
    │   ├── authService.js
    │   ├── tokenService.js   # создание и проверка JWT
    │   ├── passwordService.js# hashPassword / verifyPassword (bcrypt)
    │   ├── authorService.js
    │   ├── genreService.js
    │   ├── bookService.js
    │   └── copyService.js
    ├── middleware/
    │   ├── authMiddleware.js     # requireAuth (проверка JWT) и requireRole (роли)
    │   ├── validationMiddleware.js # validateRequest (400) и requireAnyOf
    │   └── errorHandler.js       # централизованная обработка всех ошибок
    ├── routes/               # маршруты API и порядок middleware
    │   ├── authRoutes.js
    │   ├── authorRoutes.js
    │   ├── genreRoutes.js
    │   ├── bookRoutes.js
    │   └── copyRoutes.js
    ├── validators/           # правила express-validator для каждой сущности
    │   ├── authValidators.js
    │   ├── authorValidators.js
    │   ├── genreValidators.js
    │   ├── bookValidators.js
    │   └── copyValidators.js
    └── utils/
        └── AppError.js       # класс ошибки с HTTP-статусом
```

## Установка и запуск (пошагово)

### 1. Установка Node.js

Установите Node.js версии 18 или новее: https://nodejs.org (LTS-версия). Проверка:

```bash
node -v
npm -v
```

### 2. Установка PostgreSQL

Установите PostgreSQL 14+ (https://www.postgresql.org/download/ или pgAdmin + установщик). После установки сервер PostgreSQL должен быть запущен на порту 5432.

### 3. Создание базы данных

Базу данных можно создать любым способом:

- через **psql**: `CREATE DATABASE library_db;`
- через **pgAdmin**: ПКМ по Databases → Create → Database → имя `library_db`
- либо не создавать вручную: команда `npx prisma migrate dev` (шаг 5, вариант A) создаст базу сама, если её нет

### 4. Настройка переменных окружения

Скопируйте `.env.example` в `.env` и укажите свои данные подключения к PostgreSQL и секрет JWT:

```bash
cp .env.example .env
```

```
DATABASE_URL="postgresql://postgres:1234@localhost:5432/library_db?schema=public"
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=1234
PGDATABASE=library_db
PORT=3000
JWT_SECRET="change-me-to-a-long-random-secret"
JWT_EXPIRES_IN="24h"
```

`DATABASE_URL` используется только Prisma CLI (миграции и сид через `prisma.config.ts`), а подключение самого приложения идёт через драйвер-адаптер `@prisma/adapter-pg` из переменных `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`.

Файл `.env` добавлен в `.gitignore` и не публикуется: публикуется только `.env.example` без реальных паролей.

### 5. Установка зависимостей и подготовка Prisma

```bash
npm install
```

Дальше два варианта:

- **Вариант A (разработка):** `npx prisma migrate dev` — создаст базу (если её нет) и применит миграции, затем `npx prisma generate` — сгенерирует клиент Prisma в папку `generated/`;
- **Вариант B (воспроизведение готовой структуры):** `npx prisma migrate deploy` применит готовые миграции из `prisma/migrations`, затем `npx prisma generate` сгенерирует клиент Prisma. Все три команды сразу: `npm run setup`.

Prisma CLI читает настройки из файла `prisma.config.ts`: путь к схеме, папку миграций, команду сидов и `DATABASE_URL`. Рантайм-подключение приложения настроено отдельно в `src/config/prisma.js` через `@prisma/adapter-pg`.

### 6. Тестовые данные

```bash
npx prisma db seed
```

Скрипт `prisma/seed.js` создаёт жанры, авторов, книги, экземпляры и двух пользователей (см. ниже).

### 7. Запуск API

```bash
npm run dev    # запуск с автоперезапуском при изменении файлов
npm start      # обычный запуск
```

Сервер поднимется на `http://localhost:3000`. Проверка: откройте `http://localhost:3000/` — должно вернуться «Library API работает…».

Полный сценарий с нуля:

```bash
cp .env.example .env    # и отредактировать .env
npm install
npx prisma migrate dev
npx prisma generate
npx prisma db seed
npm run dev
```

## Тестовые данные (seed)

**Пользователи:**

| Email | Пароль | Роль | Назначение |
| --- | --- | --- | --- |
| `admin@library.kz` | `Admin12345!` | admin | Администратор: весь CRUD |
| `user@library.kz` | `User12345!` | user | Обычный пользователь: выдача/возврат экземпляров |

**Справочные данные:** жанры «Роман», «Поэзия», «Фэнтези»; авторы Мухтар Ауэзов, Александр Пушкин, Джоан Роулинг; книги «Путь Абая», «Евгений Онегин», «Гарри Поттер и философский камень»; экземпляры `KB-0001`…`KB-0006` (часть свободна, `KB-0004` потерян, `KB-0006` выдан пользователю `user@library.kz`).

## Матрица прав доступа

| Действие | Гость (без JWT) | user | admin |
| --- | --- | --- | --- |
| GET списки и детали (authors, genres, books, copies) | ✅ 200 | ✅ 200 | ✅ 200 |
| POST / PATCH / DELETE для authors, genres, books, copies | ❌ 401 | ❌ 403 | ✅ 200/201 |
| POST `/api/copies/:id/issue` (выдать экземпляр себе) | ❌ 401 | ✅ 200 | ✅ 200 |
| POST `/api/copies/:id/return` (вернуть экземпляр) | ❌ 401 | только свои (чужие — 403) | любые |
| GET `/api/auth/me` | ❌ 401 | ✅ 200 | ✅ 200 |
| POST `/api/auth/register` | ✅ 201 | — | — |
| POST `/api/auth/login` | ✅ 200 | — | — |

Правила безопасности:

- при публичной регистрации роль всегда назначается `user`, повысить себя до `admin` через API нельзя (админ создаётся через seed или SQL);
- `userId` берётся только из JWT после проверки подписи — `userId` из тела запроса никогда не используется как владелец ресурса;
- `passwordHash` никогда не возвращается в ответах API;
- пароли хранятся в виде bcrypt-хеша, а не в открытом виде.

## HTTP-статусы

| Статус | Когда возвращается |
| --- | --- |
| 200 | Успешный GET, PATCH, DELETE, вход, выдача/возврат |
| 201 | Успешный POST (создание записи) |
| 400 | Ошибка валидации полей/типов, некорректный JSON, пустое тело PATCH |
| 401 | Нет JWT, неверный/просроченный токен, неверный email или пароль |
| 403 | Роль не позволяет действие (user пытается менять каталог) или пользователь возвращает чужой экземпляр |
| 404 | Запись не найдена по id |
| 409 | Конфликт: занят email, дубликат названия жанра или инвентарного номера, экземпляр уже выдан, удаление автора/жанра с книгами, ссылка на несуществующую запись |
| 500 | Внутренняя ошибка сервера (непредвиденная) |

## Документация endpoints

Обозначения доступа: **Публичный** — без токена; **user** — любой авторизованный; **admin** — только администратор.
Все запросы и ответы — JSON. Для защищённых endpoints нужен заголовок `Authorization: Bearer <accessToken>` (выдаётся при входе).

### Авторизация

#### POST /api/auth/register — регистрация нового пользователя

- **Доступ:** публичный. **Заголовки:** `Content-Type: application/json`
- **Тело запроса:** `name` (строка 2..100), `email` (валидный email, уникальный), `password` (8..128 символов)
- **Успех:** `201` — пользователь создан, роль всегда `user`
- **Ошибки:** `400` — неверные поля; `409` — email уже зарегистрирован

```json
// Request
{ "name": "Студент", "email": "new@test.kz", "password": "Secret123!" }

// Response 201
{ "user": { "id": 3, "name": "Студент", "email": "new@test.kz", "role": "user" } }

// Response 409
{ "error": "Email already registered" }
```

#### POST /api/auth/login — вход, выдача JWT

- **Доступ:** публичный. **Заголовки:** `Content-Type: application/json`
- **Тело запроса:** `email`, `password`
- **Успех:** `200` — данные пользователя и `accessToken` (JWT, живёт `JWT_EXPIRES_IN`)
- **Ошибки:** `400` — неверные поля; `401` — неверный email или пароль

```json
// Request
{ "email": "admin@library.kz", "password": "Admin12345!" }

// Response 200
{
  "user": { "id": 1, "name": "Библиотекарь", "email": "admin@library.kz", "role": "admin" },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### GET /api/auth/me — данные текущего пользователя

- **Доступ:** user/admin. **Заголовки:** `Authorization: Bearer <token>`; параметров нет
- **Успех:** `200` — `{ "user": { "id", "name", "email", "role" } }`
- **Ошибки:** `401` — нет токена или токен невалиден/просрочен

### Авторы

#### GET /api/authors — список всех авторов

- **Доступ:** публичный; параметров нет
- **Успех:** `200` — массив авторов с количеством книг (`_count.books`)

```json
[
  { "id": 1, "name": "Мухтар Ауэзов", "country": "Казахстан", "birthYear": 1897, "_count": { "books": 1 } }
]
```

#### GET /api/authors/:id — автор со всеми его книгами (связанный запрос include)

- **Доступ:** публичный. **Параметры URL:** `id` (целое число ≥ 1)
- **Успех:** `200` — автор + массив `books`
- **Ошибки:** `400` — id не число; `404` — автор не найден

#### POST /api/authors — создать автора

- **Доступ:** admin. **Заголовки:** `Authorization`, `Content-Type: application/json`
- **Тело запроса:** `name` (обяз.), `country` (необяз.), `birthYear` (необяз., число)
- **Успех:** `201` — созданный автор
- **Ошибки:** `400` — валидация; `401` — нет токена; `403` — роль не admin

```json
// Request
{ "name": "Габиден Мустафин", "country": "Казахстан", "birthYear": 1902 }

// Response 201
{ "id": 4, "name": "Габиден Мустафин", "country": "Казахстан", "birthYear": 1902 }
```

#### PATCH /api/authors/:id — частичное обновление автора

- **Доступ:** admin. **Параметры URL:** `id`
- **Тело запроса:** любое из `name`, `country`, `birthYear` (хотя бы одно поле обязательно)
- **Успех:** `200` — обновлённый автор
- **Ошибки:** `400` — валидация или пустое тело; `401`/`403`; `404` — автор не найден

#### DELETE /api/authors/:id — удалить автора

- **Доступ:** admin. **Параметры URL:** `id`
- **Успех:** `200` — `{ "message": "Author deleted" }`
- **Ошибки:** `401`/`403`; `404` — автор не найден; `409` — у автора есть книги (FK Restrict)

### Жанры

#### GET /api/genres — список жанров с количеством книг

- **Доступ:** публичный. **Успех:** `200` — массив `{ id, name, _count: { books } }`

#### GET /api/genres/:id — жанр со всеми его книгами (связанный запрос include)

- **Доступ:** публичный. **Параметры URL:** `id`
- **Успех:** `200`; **Ошибки:** `400` — id не число; `404` — жанр не найден

#### POST /api/genres — создать жанр

- **Доступ:** admin. **Тело запроса:** `{ "name": "Детектив" }` (строка 2..100, уникальная)
- **Успех:** `201` — созданный жанр
- **Ошибки:** `400` — валидация; `401`/`403`; `409` — жанр с таким названием уже есть

#### PATCH /api/genres/:id — переименовать жанр

- **Доступ:** admin. **Тело запроса:** `{ "name": "Новое название" }`
- **Успех:** `200`; **Ошибки:** `400`, `401`, `403`, `404`, `409` (дубликат названия)

#### DELETE /api/genres/:id — удалить жанр

- **Доступ:** admin. **Успех:** `200` — `{ "message": "Genre deleted" }`
- **Ошибки:** `401`/`403`; `404`; `409` — в жанре есть книги (FK Restrict)

### Книги (основная сущность — полный CRUD)

#### GET /api/books — список книг с автором, жанром и числом экземпляров

- **Доступ:** публичный
- **Параметры query (все необязательные):** `authorId` — только книги автора; `genreId` — только книги жанра; `available=true` — книги, у которых есть свободный экземпляр (связанный запрос `where: { copies: { some: { status: "available" } } }`)
- **Успех:** `200` — массив книг
- **Ошибки:** `400` — неверные типы параметров

```json
[
  {
    "id": 1,
    "title": "Путь Абая",
    "issueYear": 1942,
    "description": "Роман-эпопея о жизни Абая Кунанбаева",
    "authorId": 1,
    "genreId": 1,
    "author": { "id": 1, "name": "Мухтар Ауэзов" },
    "genre": { "id": 1, "name": "Роман" },
    "_count": { "copies": 2 }
  }
]
```

#### GET /api/books/:id — книга с автором, жанром и всеми её экземплярами

- **Доступ:** публичный. **Параметры URL:** `id`
- **Успех:** `200` — книга + связанные `author`, `genre`, `copies` (include)
- **Ошибки:** `400` — id не число; `404` — книга не найдена

```json
{
  "id": 1,
  "title": "Путь Абая",
  "issueYear": 1942,
  "description": "Роман-эпопея о жизни Абая Кунанбаева",
  "authorId": 1,
  "genreId": 1,
  "createdAt": "2026-11-28T19:49:35.528Z",
  "author": { "id": 1, "name": "Мухтар Ауэзов", "country": "Казахстан", "birthYear": 1897 },
  "genre": { "id": 1, "name": "Роман" },
  "copies": [
    { "id": 1, "inventoryCode": "KB-0001", "status": "available", "issuedAt": null },
    { "id": 2, "inventoryCode": "KB-0002", "status": "available", "issuedAt": null }
  ]
}
```

#### POST /api/books — создать книгу

- **Доступ:** admin. **Заголовки:** `Authorization`, `Content-Type: application/json`
- **Тело запроса:** `title` (обяз., 2..200), `authorId` (обяз., существующий автор), `genreId` (обяз., существующий жанр), `issueYear` (необяз., 1400..2100), `description` (необяз.)
- **Успех:** `201` — созданная книга с author и genre
- **Ошибки:** `400` — валидация; `401`/`403`; `409` — автора или жанра с таким id не существует (FK)

```json
// Request
{ "title": "Абай", "issueYear": 2024, "description": "Роман", "authorId": 1, "genreId": 1 }

// Response 201
{
  "id": 4, "title": "Абай", "issueYear": 2024, "description": "Роман",
  "authorId": 1, "genreId": 1,
  "author": { "id": 1, "name": "Мухтар Ауэзов" },
  "genre": { "id": 1, "name": "Роман" }
}
```

#### PATCH /api/books/:id — частичное обновление книги

- **Доступ:** admin. **Тело запроса:** любое из `title`, `authorId`, `genreId`, `issueYear`, `description` (хотя бы одно)
- **Успех:** `200` — обновлённая книга
- **Ошибки:** `400`; `401`/`403`; `404` — книга не найдена; `409` — несуществующий authorId/genreId

#### DELETE /api/books/:id — удалить книгу

- **Доступ:** admin. **Успех:** `200` — `{ "message": "Book deleted" }` (экземпляры удаляются каскадно)
- **Ошибки:** `401`/`403`; `404` — книга не найдена

### Экземпляры книг

#### GET /api/copies — список всех экземпляров

- **Доступ:** публичный. **Успех:** `200` — массив экземпляров с книгой (`book`) и держателем (`issuedTo`, без email)

```json
[
  {
    "id": 6,
    "inventoryCode": "KB-0006",
    "status": "issued",
    "issuedAt": "2026-11-28T19:50:00.000Z",
    "book": { "id": 3, "title": "Гарри Поттер и философский камень" },
    "issuedTo": { "id": 2, "name": "Студент" }
  }
]
```

#### GET /api/copies/:id — экземпляр по id

- **Доступ:** публичный. **Успех:** `200`; **Ошибки:** `400` — id не число; `404` — экземпляр не найден

#### POST /api/copies — добавить экземпляр книги

- **Доступ:** admin
- **Тело запроса:** `bookId` (обяз., существующая книга), `inventoryCode` (обяз., уникальный, 1..50)
- **Успех:** `201` — созданный экземпляр со статусом `available` по умолчанию
- **Ошибки:** `400` — валидация; `401`/`403`; `409` — дубликат инвентарного номера или несуществующая книга

```json
// Request
{ "bookId": 1, "inventoryCode": "KB-0999" }

// Response 201
{ "id": 7, "inventoryCode": "KB-0999", "status": "available", "book": { "id": 1, "title": "Путь Абая" } }
```

#### PATCH /api/copies/:id — обновить экземпляр

- **Доступ:** admin. **Тело запроса:** любое из `bookId`, `inventoryCode`, `status` (`available`/`issued`/`lost`)
- **Успех:** `200` — обновлённый экземпляр
- **Ошибки:** `400` (в т.ч. неверный статус); `401`/`403`; `404`; `409` (дубликат кода/несуществующая книга)

#### DELETE /api/copies/:id — удалить экземпляр

- **Доступ:** admin. **Успех:** `200` — `{ "message": "Copy deleted" }`
- **Ошибки:** `401`/`403`; `404`

#### POST /api/copies/:id/issue — выдать экземпляр на руки

- **Доступ:** user/admin. **Заголовки:** `Authorization`
- **Параметры URL:** `id` экземпляра. Тела запроса нет: userId берётся из JWT, а не из клиента
- **Успех:** `200` — экземпляр со статусом `issued`, владельцем и датой выдачи
- **Ошибки:** `401` — нет/неверен токен; `404` — экземпляр не найден; `409` — экземпляр уже выдан или потерян

```json
// Response 200
{
  "id": 1, "inventoryCode": "KB-0001", "status": "issued",
  "issuedAt": "2026-11-28T20:00:00.000Z",
  "book": { "id": 1, "title": "Путь Абая" }
}
```

#### POST /api/copies/:id/return — вернуть экземпляр

- **Доступ:** user (только тот, кому выдан) / admin (любой)
- **Успех:** `200` — экземпляр снова `available`, владелец и дата сброшены
- **Ошибки:** `401`; `403` — пользователь возвращает чужой экземпляр; `404`; `409` — экземпляр не находится на руках

#### GET / — проверка работы сервера

- **Доступ:** публичный. **Успех:** `200` — текст «Library API работает…»