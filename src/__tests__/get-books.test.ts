import request from "supertest";
import { BookStatus } from "@prisma/client";

import { app } from "../api";
import { prisma } from "./test-utils/prisma-client";
import { createBook } from "./test-utils/create-book";

beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("GET /books", () => {
  const ENDPOINT = "/books";

  test("Given published books, they are returned with pagination", async () => {
    await createBook({
      title: "Clean Code",
      author: "Robert C. Martin",
    });

    await createBook({
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt",
    });

    const response = await request(app).get(ENDPOINT);

    expect(response.status).toBe(200);

    expect(response.body.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    });

    expect(response.body.books).toHaveLength(2);

    expect(response.body.books).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Clean Code",
          author: "Robert C. Martin",
          status: BookStatus.PUBLISHED,
        }),
        expect.objectContaining({
          title: "The Pragmatic Programmer",
          author: "Andrew Hunt",
          status: BookStatus.PUBLISHED,
        }),
      ]),
    );
  });

  test("Given published and sold books, sold books are excluded", async () => {
    await createBook({
      title: "Available Book",
      status: BookStatus.PUBLISHED,
    });

    await createBook({
      title: "Sold Book",
      status: BookStatus.SOLD,
      soldAt: new Date(),
    });

    const response = await request(app).get(ENDPOINT);

    expect(response.status).toBe(200);
    expect(response.body.books).toHaveLength(1);

    expect(response.body.books[0]).toEqual(
      expect.objectContaining({
        title: "Available Book",
        status: BookStatus.PUBLISHED,
      }),
    );

    expect(response.body.pagination.total).toBe(1);

    expect(
      response.body.books.some(
        (book: { title: string }) => book.title === "Sold Book",
      ),
    ).toBe(false);
  });

  test("Given a title search, only matching books are returned", async () => {
    await createBook({
      title: "Clean Code",
      author: "Robert C. Martin",
    });

    await createBook({
      title: "Domain-Driven Design",
      author: "Eric Evans",
    });

    const response = await request(app)
      .get(ENDPOINT)
      .query({
        search: "clean",
      });

    expect(response.status).toBe(200);
    expect(response.body.books).toHaveLength(1);

    expect(response.body.books[0]).toEqual(
      expect.objectContaining({
        title: "Clean Code",
      }),
    );

    expect(response.body.pagination.total).toBe(1);
  });

  test("Given an author search, only matching books are returned", async () => {
    await createBook({
      title: "Clean Architecture",
      author: "Robert C. Martin",
    });

    await createBook({
      title: "Refactoring",
      author: "Martin Fowler",
    });

    const response = await request(app)
      .get(ENDPOINT)
      .query({
        search: "fowler",
      });

    expect(response.status).toBe(200);
    expect(response.body.books).toHaveLength(1);

    expect(response.body.books[0]).toEqual(
      expect.objectContaining({
        title: "Refactoring",
        author: "Martin Fowler",
      }),
    );

    expect(response.body.pagination.total).toBe(1);
  });

  test("Given page and limit, the results are paginated", async () => {
    const owner = await prisma.user.create({
      data: {
        name: "Pagination Owner",
        email: "pagination-owner@test.com",
        password: "hashed-test-password",
      },
    });

    const now = Date.now();

    await prisma.book.createMany({
      data: [
        {
          title: "Book 1",
          description: "Description 1",
          price: 10,
          author: "Author 1",
          ownerId: owner.id,
          createdAt: new Date(now - 3000),
        },
        {
          title: "Book 2",
          description: "Description 2",
          price: 20,
          author: "Author 2",
          ownerId: owner.id,
          createdAt: new Date(now - 2000),
        },
        {
          title: "Book 3",
          description: "Description 3",
          price: 30,
          author: "Author 3",
          ownerId: owner.id,
          createdAt: new Date(now - 1000),
        },
      ],
    });

    const response = await request(app)
      .get(ENDPOINT)
      .query({
        page: 2,
        limit: 2,
      });

    expect(response.status).toBe(200);

    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 2,
      total: 3,
      totalPages: 2,
    });

    expect(response.body.books).toHaveLength(1);

    // El repositorio ordena por createdAt descendente:
    // página 1 => Book 3, Book 2
    // página 2 => Book 1
    expect(response.body.books[0]).toEqual(
      expect.objectContaining({
        title: "Book 1",
      }),
    );
  });

  test("Given an invalid page, the request is rejected", async () => {
    const response = await request(app)
      .get(ENDPOINT)
      .query({
        page: 0,
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Page must be a positive integer",
    });
  });

  test("Given an invalid limit, the request is rejected", async () => {
    const response = await request(app)
      .get(ENDPOINT)
      .query({
        limit: 101,
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Limit must be an integer between 1 and 100",
    });
  });
});