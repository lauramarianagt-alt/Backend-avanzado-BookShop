import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { FindMyBooksUseCase } from "../../../domain/book/use-cases/FindMyBooksUseCase";


export class FindMyBooksController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Authentication is required",
        });
      }

      const repository = new PrismaBookRepository();
      const useCase = new FindMyBooksUseCase(repository);

      const books = await useCase.execute({
        ownerId: req.user.id,
      });

      return res.status(200).json({
        books,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}