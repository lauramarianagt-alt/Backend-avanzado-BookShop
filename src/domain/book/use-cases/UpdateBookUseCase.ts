import { Book } from "../Book";
import {
  BookRepository,
  UpdateBookInput,
} from "../repositories/BookRepository";

export interface UpdateBookUseCaseInput extends UpdateBookInput {
  id: number;
  userId: number;
}

export class UpdateBookUseCase {
  constructor(
    private readonly repository: BookRepository,
  ) {}

  async execute(
    input: UpdateBookUseCaseInput,
  ): Promise<Book> {
    const book = await this.repository.findById(input.id);

    if (!book) {
      throw new Error("Book not found");
    }

    if (book.ownerId !== input.userId) {
      throw new Error(
        "You are not allowed to edit this book",
      );
    }

    return this.repository.update(input.id, {
      ...(input.title !== undefined
        ? { title: input.title }
        : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.price !== undefined
        ? { price: input.price }
        : {}),
      ...(input.author !== undefined
        ? { author: input.author }
        : {}),
    });
  }
}