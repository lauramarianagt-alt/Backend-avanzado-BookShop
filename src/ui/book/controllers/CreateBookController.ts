import { Request, Response } from "express";

import { PrismaBookRepository } from "../../../infraestructure/database/PrismaBookRepository";
import { CreateBookUseCase } from "../../../domain/book/use-cases/CreateBookUseCase";


export class CreateBookController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      const { title, description, price, author } = req.body;

      const ownerId = req.user!.id;

      const repository = new PrismaBookRepository();
      const useCase = new CreateBookUseCase(repository);

      const book = await useCase.execute({
        title,
        description,
        price,
        author,
        ownerId,
      });

      return res.status(201).json(book);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      return res.status(400).json({ message });
    }
  }
}