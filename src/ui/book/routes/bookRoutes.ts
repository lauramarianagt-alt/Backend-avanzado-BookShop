import { Router } from "express";

import { authenticationMiddleware } from "../../user/middlewares/authenticationMiddleware";

import { CreateBookController } from "../controllers/CreateBookController";
import { BuyBookController } from "../controllers/BuyBookController";
import { DeleteBookController } from "../controllers/DeleteBookController";
import { FindBooksController } from "../controllers/FindBooksController";
import { UpdateBookController } from "../controllers/UpdateBookController";




const bookRoutes = Router();

const createBookController = new CreateBookController();
const buyBookController = new BuyBookController();
const deleteBookController = new DeleteBookController();
const findBooksController = new FindBooksController();
const updateBookController = new UpdateBookController();


bookRoutes.get(
  "/",
  (req, res) => findBooksController.handle(req, res),
);

bookRoutes.post(
  "/",
  authenticationMiddleware,
  (req, res) => createBookController.handle(req, res)
);

bookRoutes.post(
  "/:id/buy",
  authenticationMiddleware,
  (req, res) => buyBookController.handle(req, res),
);

bookRoutes.put(
  "/:id",
  authenticationMiddleware,
  (req, res) => updateBookController.handle(req, res),
);

bookRoutes.delete(
  "/:id",
  authenticationMiddleware,
  (req, res) => deleteBookController.handle(req, res),
);


export { bookRoutes };