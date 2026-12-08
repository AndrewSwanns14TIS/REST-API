import {
  getAllAuthors,
  findAuthorById,
  addAuthor,
  updateAuthorById,
  deleteAuthorById,
} from "../services/authorService.js";

export async function getAuthors(req, res, next) {
  try {
    res.json(await getAllAuthors());
  } catch (error) {
    next(error);
  }
}

export async function getAuthorById(req, res, next) {
  try {
    const author = await findAuthorById(req.params.id);

    if (!author) {
      return res.status(404).json({
        error: "Author not found",
      });
    }

    res.json(author);
  } catch (error) {
    next(error);
  }
}

export async function createAuthor(req, res, next) {
  try {
    const author = await addAuthor(req.body);
    res.status(201).json(author);
  } catch (error) {
    next(error);
  }
}

export async function updateAuthor(req, res, next) {
  try {
    const changes = Object.fromEntries(
      Object.entries(req.body).filter(([, value]) => value !== undefined)
    );

    const author = await updateAuthorById(req.params.id, changes);

    if (!author) {
      return res.status(404).json({
        error: "Author not found",
      });
    }

    res.json(author);
  } catch (error) {
    next(error);
  }
}

export async function deleteAuthor(req, res, next) {
  try {
    const author = await deleteAuthorById(req.params.id);

    if (!author) {
      return res.status(404).json({
        error: "Author not found",
      });
    }

    res.json({ message: "Author deleted" });
  } catch (error) {
    next(error);
  }
}
