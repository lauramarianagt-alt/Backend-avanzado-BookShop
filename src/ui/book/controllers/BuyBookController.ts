import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { BuyBookUseCase } from "../../../domain/book/use-cases/BuyBookUseCase";


export class BuyBookController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Authentication is required",
        });
      }

      const bookId = Number(req.params.id);

      if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
          message: "Invalid book id",
        });
      }

      const repository = new PrismaBookRepository();
      const useCase = new BuyBookUseCase(repository);

      const book = await useCase.execute({
        bookId,
        buyerId: req.user.id,
      });

      return res.status(200).json(book);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}