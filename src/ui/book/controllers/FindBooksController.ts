import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { FindBooksUseCase } from "../../../domain/book/use-cases/FindBooksUseCase";

export class FindBooksController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);

      const search =
        typeof req.query.search === "string"
          ? req.query.search
          : undefined;

      const repository = new PrismaBookRepository();
      const useCase = new FindBooksUseCase(repository);

      const result = await useCase.execute({
        page,
        limit,
        ...(search ? { search } : {}),
      });

      return res.status(200).json(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}