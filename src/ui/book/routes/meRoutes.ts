import { Router } from "express";

import { authenticationMiddleware } from "../../user/middlewares/authenticationMiddleware";
import { FindMyBooksController } from "../controllers/FindMyBooksController";

const meRoutes = Router();

const findMyBooksController = new FindMyBooksController();

meRoutes.get(
  "/books",
  authenticationMiddleware,
  (req, res) => findMyBooksController.handle(req, res),
);

export { meRoutes };