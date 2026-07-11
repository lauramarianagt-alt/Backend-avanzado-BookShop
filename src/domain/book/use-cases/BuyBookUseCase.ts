import { Book, BookStatus } from "../Book";
import { BookRepository } from "../repositories/BookRepository";

export interface BuyBookUseCaseInput {
  bookId: number;
  buyerId: number;
}

export class BuyBookUseCase {
  constructor(
    private readonly repository: BookRepository,
  ) {}

  async execute(
    input: BuyBookUseCaseInput,
  ): Promise<Book> {
    const book = await this.repository.findById(input.bookId);

    if (!book) {
      throw new Error("Book not found");
    }

    if (book.status === BookStatus.SOLD) {
      throw new Error("Book has already been sold");
    }

    if (book.ownerId === input.buyerId) {
      throw new Error(
        "You cannot buy your own book",
      );
    }

    return this.repository.buy({
      id: input.bookId,
      soldAt: new Date(),
    });
  }
}