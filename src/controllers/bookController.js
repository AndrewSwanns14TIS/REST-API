import {
  getAllBooks,
  findBookById,
  addBook,
  updateBookById,
  deleteBookById,
} from "../services/bookService.js";

export async function getBooks(req, res, next) {
  try {
    const books = await getAllBooks({
      authorId: req.query.authorId,
      genreId: req.query.genreId,
      available: req.query.available,
    });
    res.json(books);
  } catch (error) {
    next(error);
  }
}

export async function getBookById(req, res, next) {
  try {
    const book = await findBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json(book);
  } catch (error) {
    next(error);
  }
}

export async function createBook(req, res, next) {
  try {
    const book = await addBook(req.body);
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
}

export async function updateBook(req, res, next) {
  try {
    const changes = Object.fromEntries(
      Object.entries(req.body).filter(([, value]) => value !== undefined)
    );

    const book = await updateBookById(req.params.id, changes);

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json(book);
  } catch (error) {
    next(error);
  }
}

export async function deleteBook(req, res, next) {
  try {
    const book = await deleteBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json({ message: "Book deleted" });
  } catch (error) {
    next(error);
  }
}
