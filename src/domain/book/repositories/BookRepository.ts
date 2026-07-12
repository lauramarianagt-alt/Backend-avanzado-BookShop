import { Book, BookStatus } from "../Book";

export interface CreateBookInput {
  title: string;
  description: string;
  price: number;
  author: string;
  ownerId: number;
}

export interface CreateBookRepositoryInput extends CreateBookInput {
  status: BookStatus;
  soldAt: Date | null;
}

export interface FindBooksInput {
  page: number;
  limit: number;
  search?: string;
}

export interface FindBooksRepositoryInput extends FindBooksInput {
  status: BookStatus;
}

export interface FindBooksRepositoryOutput {
  books: Book[];
  total: number;
}

export interface UpdateBookInput {
  title?: string;
  description?: string;
  price?: number;
  author?: string;
}

export interface BookRepository {
  create(input: CreateBookRepositoryInput): Promise<Book>;

  findMany(
    input: FindBooksRepositoryInput,
  ): Promise<FindBooksRepositoryOutput>;

  findById(id: number): Promise<Book | null>;

  findByOwnerId(ownerId: number): Promise<Book[]>;

  findPublishedOlderThan(date: Date): Promise<Book[]>;

  update(
    id: number,
    input: UpdateBookInput,
  ): Promise<Book>;

  delete(id: number): Promise<void>;

  buy(input: BuyBookRepositoryInput): Promise<Book>;
}

export interface BuyBookRepositoryInput {
  id: number;
  soldAt: Date;
}