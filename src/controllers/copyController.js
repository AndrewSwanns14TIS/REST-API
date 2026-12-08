import {
  getAllCopies,
  findCopyById,
  addCopy,
  updateCopyById,
  deleteCopyById,
  issueCopyById,
  returnCopyById,
} from "../services/copyService.js";

export async function getCopies(req, res, next) {
  try {
    res.json(await getAllCopies());
  } catch (error) {
    next(error);
  }
}

export async function getCopyById(req, res, next) {
  try {
    const copy = await findCopyById(req.params.id);

    if (!copy) {
      return res.status(404).json({
        error: "Copy not found",
      });
    }

    res.json(copy);
  } catch (error) {
    next(error);
  }
}

export async function createCopy(req, res, next) {
  try {
    const copy = await addCopy(req.body);
    res.status(201).json(copy);
  } catch (error) {
    next(error);
  }
}

export async function updateCopy(req, res, next) {
  try {
    const changes = Object.fromEntries(
      Object.entries(req.body).filter(([, value]) => value !== undefined)
    );

    const copy = await updateCopyById(req.params.id, changes);

    if (!copy) {
      return res.status(404).json({
        error: "Copy not found",
      });
    }

    res.json(copy);
  } catch (error) {
    next(error);
  }
}

export async function deleteCopy(req, res, next) {
  try {
    const copy = await deleteCopyById(req.params.id);

    if (!copy) {
      return res.status(404).json({
        error: "Copy not found",
      });
    }

    res.json({ message: "Copy deleted" });
  } catch (error) {
    next(error);
  }
}

// Выдача экземпляра: пользователю, который сделал запрос (id из JWT, а не из тела)
export async function issueCopy(req, res, next) {
  try {
    const copy = await issueCopyById(req.params.id, req.user.id);
    res.json(copy);
  } catch (error) {
    next(error);
  }
}

// Возврат экземпляра: владелец или администратор
export async function returnCopy(req, res, next) {
  try {
    const copy = await returnCopyById(req.params.id, req.user);
    res.json(copy);
  } catch (error) {
    next(error);
  }
}
