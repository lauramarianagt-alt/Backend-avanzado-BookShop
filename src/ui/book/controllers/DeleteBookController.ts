import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { DeleteBookUseCase } from "../../../domain/book/use-cases/DeleteBookUseCase";


export class DeleteBookController {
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
      const useCase = new DeleteBookUseCase(repository);

      await useCase.execute({
        id,
        userId: req.user.id,
      });

      return res.status(204).send();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}