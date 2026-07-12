import {
  Book as PrismaBook,
  PrismaClient,
} from "@prisma/client";

import {
  Book,
  BookStatus,
} from "../../domain/book/Book";

import {
  BookRepository,
  CreateBookRepositoryInput,
  FindBooksRepositoryInput,
  FindBooksRepositoryOutput,
  UpdateBookInput,
  BuyBookRepositoryInput,
} from "../../domain/book/repositories/BookRepository";

const prisma = new PrismaClient();

export class PrismaBookRepository implements BookRepository {
  private toDomain(book: PrismaBook): Book {
    return new Book({
      id: book.id,
      title: book.title,
      description: book.description,
      price: book.price,
      author: book.author,
      status:
        book.status === "PUBLISHED"
          ? BookStatus.PUBLISHED
          : BookStatus.SOLD,
      ownerId: book.ownerId,
      soldAt: book.soldAt,
      createdAt: book.createdAt,
      updatedAt: book.updatedAt,
    });
  }

  async create(
    input: CreateBookRepositoryInput,
  ): Promise<Book> {
    const book = await prisma.book.create({
      data: {
        title: input.title,
        description: input.description,
        price: input.price,
        author: input.author,
        status: input.status,
        ownerId: input.ownerId,
        soldAt: input.soldAt,
      },
    });

    return this.toDomain(book);
  }

  async findMany(
    input: FindBooksRepositoryInput,
  ): Promise<FindBooksRepositoryOutput> {
    const skip = (input.page - 1) * input.limit;

    const where = {
      status: input.status,
      ...(input.search
        ? {
            OR: [
              {
                title: {
                  contains: input.search,
                  mode: "insensitive" as const,
                },
              },
              {
                author: {
                  contains: input.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };
  
    const [prismaBooks, total] = await prisma.$transaction([
      prisma.book.findMany({
        where,
        skip,
        take: input.limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.book.count({
        where,
      }),
    ]);

    return {
      books: prismaBooks.map((book) => this.toDomain(book)),
      total,
    };
  }

  async findByOwnerId(ownerId: number): Promise<Book[]> {
      const books = await prisma.book.findMany({
        where: {
          ownerId,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
      
      return books.map((book) => this.toDomain(book));
    }

  async findById(id: number): Promise<Book | null> {
    const book = await prisma.book.findUnique({
      where: {
        id,
      },
    });

    return book ? this.toDomain(book) : null;
  }

  async findPublishedOlderThan(date: Date): Promise<Book[]> {
  const books = await prisma.book.findMany({
    where: {
      status: "PUBLISHED",
      createdAt: {
        lt: date,
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return books.map((book) => this.toDomain(book));

}

  async update(
    id: number,
    input: UpdateBookInput,
  ): Promise<Book> {
    const book = await prisma.book.update({
      where: {
        id,
      },
      data: {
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
      },
    });

    return this.toDomain(book);
  }

  async delete(id: number): Promise<void> {
    await prisma.book.delete({
      where: {
        id,
      },
    });
  }

  async buy(
  input: BuyBookRepositoryInput,
): Promise<Book> {
  const book = await prisma.book.update({
    where: {
      id: input.id,
    },
    data: {
      status: "SOLD",
      soldAt: input.soldAt,
    },
  });

  return this.toDomain(book);
}
}