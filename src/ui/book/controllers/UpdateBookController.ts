import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { UpdateBookUseCase } from "../../../domain/book/use-cases/UpdateBookUseCase";

export class UpdateBookController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Authentication is required",
        });
      }

      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid book id",
        });
      }

      const repository = new PrismaBookRepository();
      const useCase = new UpdateBookUseCase(repository);

      const book = await useCase.execute({
        id,
        userId: req.user.id,
        ...(typeof req.body.title === "string"
          ? { title: req.body.title }
          : {}),
        ...(typeof req.body.description === "string"
          ? { description: req.body.description }
          : {}),
        ...(typeof req.body.price === "number"
          ? { price: req.body.price }
          : {}),
        ...(typeof req.body.author === "string"
          ? { author: req.body.author }
          : {}),
      });

      return res.status(200).json(book);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}