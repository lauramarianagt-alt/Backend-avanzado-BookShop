import { Book, BookStatus } from "../Book";
import {
  BookRepository,
  CreateBookInput,
} from "../repositories/BookRepository";

export class CreateBookUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(input: CreateBookInput): Promise<Book> {
    const title = input.title.trim();
    const description = input.description.trim();
    const author = input.author.trim();

    if (!title) {
      throw new Error("Book title is required");
    }

    if (!description) {
      throw new Error("Book description is required");
    }

    if (!author) {
      throw new Error("Book author is required");
    }

    if (!Number.isFinite(input.price) || input.price <= 0) {
      throw new Error("Book price must be greater than zero");
    }

    return this.bookRepository.create({
      title,
      description,
      author,
      price: input.price,
      ownerId: input.ownerId,
      status: BookStatus.PUBLISHED,
      soldAt: null,
    });
  }
}