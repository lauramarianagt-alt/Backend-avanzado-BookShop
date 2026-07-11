import { Book, BookStatus } from "../Book";
import {
  BookRepository,
  FindBooksInput,
} from "../repositories/BookRepository";

interface FindBooksOutput {
  books: Book[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class FindBooksUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(input: FindBooksInput): Promise<FindBooksOutput> {
    if (!Number.isInteger(input.page) || input.page < 1) {
      throw new Error("Page must be a positive integer");
    }

    if (
      !Number.isInteger(input.limit) ||
      input.limit < 1 ||
      input.limit > 100
    ) {
      throw new Error("Limit must be an integer between 1 and 100");
    }

    const search = input.search?.trim() || undefined;

    const result = await this.bookRepository.findMany({
      page: input.page,
      limit: input.limit,
      status: BookStatus.PUBLISHED,
      ...(search ? { search } : {}),
    });

    return {
      books: result.books,
      pagination: {
        page: input.page,
        limit: input.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / input.limit),
      },
    };
  }
}