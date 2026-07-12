import request from "supertest";
import { BookStatus } from "@prisma/client";

import { app } from "../api";
import { prisma } from "./test-utils/prisma-client";
import { createBook } from "./test-utils/create-book";
import {
  createUser,
  TEST_USER,
} from "./test-utils/create-user";
import { signinUser } from "./test-utils/signin-user";

beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /books/:id/buy", () => {
  test("Given a published book and an authenticated buyer, the book is purchased", async () => {
    await createUser();
    const accessToken = await signinUser();

    const book = await createBook();

    const response = await request(app)
      .post(`/books/${book.id}/buy`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: book.id,
        title: book.title,
        status: BookStatus.SOLD,
      }),
    );

    expect(response.body.soldAt).not.toBeNull();

    const purchasedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(purchasedBook).not.toBeNull();
    expect(purchasedBook?.status).toBe(BookStatus.SOLD);
    expect(purchasedBook?.soldAt).not.toBeNull();
  });

  test("Given no authentication token, the request is rejected", async () => {
    const book = await createBook();

    const response = await request(app).post(
      `/books/${book.id}/buy`,
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication token is required",
    });

    const unchangedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook?.status).toBe(
      BookStatus.PUBLISHED,
    );
    expect(unchangedBook?.soldAt).toBeNull();
  });

  test("Given an invalid book id, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .post("/books/not-a-number/buy")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Invalid book id",
    });
  });

  test("Given a nonexistent book, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .post("/books/999999/buy")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Book not found",
    });
  });

  test("Given an already sold book, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const soldAt = new Date();

    const book = await createBook({
      status: BookStatus.SOLD,
      soldAt,
    });

    const response = await request(app)
      .post(`/books/${book.id}/buy`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Book has already been sold",
    });

    const unchangedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook?.status).toBe(BookStatus.SOLD);
    expect(unchangedBook?.soldAt).toEqual(soldAt);
  });

  test("Given a user attempts to buy their own book, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const owner = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const book = await createBook({
      ownerId: owner.id,
    });

    const response = await request(app)
      .post(`/books/${book.id}/buy`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "You cannot buy your own book",
    });

    const unchangedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook?.status).toBe(
      BookStatus.PUBLISHED,
    );
    expect(unchangedBook?.soldAt).toBeNull();
  });
});