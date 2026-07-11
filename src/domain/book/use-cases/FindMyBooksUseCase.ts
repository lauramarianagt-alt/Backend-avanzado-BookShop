import { Book } from "../Book";
import { BookRepository } from "../repositories/BookRepository";

interface FindMyBooksInput {
  ownerId: number;
}

export class FindMyBooksUseCase {
  constructor(
    private readonly repository: BookRepository,
  ) {}

  async execute(input: FindMyBooksInput): Promise<Book[]> {
    return this.repository.findByOwnerId(input.ownerId);
  }
}