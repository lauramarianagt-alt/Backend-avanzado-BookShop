import { BookStatus } from "../Book";
import { BookRepository } from "../repositories/BookRepository";

export interface DeleteBookUseCaseInput {
  id: number;
  userId: number;
}

export class DeleteBookUseCase {
  constructor(
    private readonly repository: BookRepository,
  ) {}

  async execute(
    input: DeleteBookUseCaseInput,
  ): Promise<void> {
    const book = await this.repository.findById(input.id);

    if (!book) {
      throw new Error("Book not found");
    }

    if (book.ownerId !== input.userId) {
      throw new Error(
        "You are not allowed to delete this book",
      );
    }

    if (book.status === BookStatus.SOLD) {
      throw new Error(
        "Sold books cannot be deleted",
      );
    }

    await this.repository.delete(input.id);
  }
}