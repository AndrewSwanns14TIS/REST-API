import {
  getAllGenres,
  findGenreById,
  addGenre,
  updateGenreById,
  deleteGenreById,
} from "../services/genreService.js";

export async function getGenres(req, res, next) {
  try {
    res.json(await getAllGenres());
  } catch (error) {
    next(error);
  }
}

export async function getGenreById(req, res, next) {
  try {
    const genre = await findGenreById(req.params.id);

    if (!genre) {
      return res.status(404).json({
        error: "Genre not found",
      });
    }

    res.json(genre);
  } catch (error) {
    next(error);
  }
}

export async function createGenre(req, res, next) {
  try {
    const genre = await addGenre(req.body.name);
    res.status(201).json(genre);
  } catch (error) {
    next(error);
  }
}

export async function updateGenre(req, res, next) {
  try {
    const genre = await updateGenreById(req.params.id, { name: req.body.name });

    if (!genre) {
      return res.status(404).json({
        error: "Genre not found",
      });
    }

    res.json(genre);
  } catch (error) {
    next(error);
  }
}

export async function deleteGenre(req, res, next) {
  try {
    const genre = await deleteGenreById(req.params.id);

    if (!genre) {
      return res.status(404).json({
        error: "Genre not found",
      });
    }

    res.json({ message: "Genre deleted" });
  } catch (error) {
    next(error);
  }
}
