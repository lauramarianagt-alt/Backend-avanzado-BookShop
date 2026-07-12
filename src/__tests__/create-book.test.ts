import request from "supertest";
import { BookStatus } from "@prisma/client";

import { app } from "../api";
import { prisma } from "./test-utils/prisma-client";
import { createUser } from "./test-utils/create-user";
import { signinUser } from "./test-utils/signin-user";


beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /books", () => {
  const ENDPOINT = "/books";

  test("Given valid data and authentication, a book is created", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .post(ENDPOINT)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Clean Code",
        description: "A book about writing maintainable software",
        price: 24.99,
        author: "Robert C. Martin",
      });

    expect(response.status).toBe(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        title: "Clean Code",
        description: "A book about writing maintainable software",
        price: 24.99,
        author: "Robert C. Martin",
        status: BookStatus.PUBLISHED,
      }),
    );

    const createdBook = await prisma.book.findFirst({
      where: {
        title: "Clean Code",
      },
    });

    expect(createdBook).not.toBeNull();
    expect(createdBook?.author).toBe("Robert C. Martin");
    expect(createdBook?.status).toBe(BookStatus.PUBLISHED);
    expect(createdBook?.soldAt).toBeNull();
  });

  test("Given no authentication token, the request is rejected", async () => {
    const response = await request(app)
      .post(ENDPOINT)
      .send({
        title: "Clean Code",
        description: "A book about writing maintainable software",
        price: 24.99,
        author: "Robert C. Martin",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication token is required",
    });

    const booksCount = await prisma.book.count();

    expect(booksCount).toBe(0);
  });

  test("Given an invalid authentication token, the request is rejected", async () => {
    const response = await request(app)
      .post(ENDPOINT)
      .set("Authorization", "Bearer invalid-token")
      .send({
        title: "Clean Code",
        description: "A book about writing maintainable software",
        price: 24.99,
        author: "Robert C. Martin",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired authentication token",
    });
  });

  test("Given invalid book data, the book is not created", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .post(ENDPOINT)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        description: "Book without a title",
        price: 24.99,
        author: "Test Author",
      });

    expect(response.status).toBe(400);

    const booksCount = await prisma.book.count();

    expect(booksCount).toBe(0);
  });
});