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

describe("DELETE /books/:id", () => {
  test("Given the book owner, the book is deleted", async () => {
    await createUser();
    const accessToken = await signinUser();

    const owner = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const book = await createBook({
      ownerId: owner.id,
      title: "Book to delete",
    });

    const response = await request(app)
      .delete(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    const deletedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(deletedBook).toBeNull();
  });

  test("Given no authentication token, the request is rejected", async () => {
    const book = await createBook({
      title: "Book that must remain",
    });

    const response = await request(app).delete(
      `/books/${book.id}`,
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication token is required",
    });

    const existingBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(existingBook).not.toBeNull();
  });

  test("Given an invalid authentication token, the request is rejected", async () => {
    const book = await createBook({
      title: "Book that must remain",
    });

    const response = await request(app)
      .delete(`/books/${book.id}`)
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired authentication token",
    });

    const existingBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(existingBook).not.toBeNull();
  });

  test("Given an invalid book id, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .delete("/books/not-a-number")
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
      .delete("/books/999999")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Book not found",
    });
  });

  test("Given a book owned by another user, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: "other-user-delete@test.com",
        password: "hashed-test-password",
      },
    });

    const book = await createBook({
      ownerId: otherUser.id,
      title: "Another user's book",
    });

    const response = await request(app)
      .delete(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "You are not allowed to delete this book",
    });

    const existingBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(existingBook).not.toBeNull();
    expect(existingBook?.title).toBe(
      "Another user's book",
    );
  });

  test("Given a sold book, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const owner = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const soldAt = new Date();

    const book = await createBook({
      ownerId: owner.id,
      title: "Sold book",
      status: BookStatus.SOLD,
      soldAt,
    });

    const response = await request(app)
      .delete(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Sold books cannot be deleted",
    });

    const existingBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(existingBook).not.toBeNull();
    expect(existingBook?.status).toBe(BookStatus.SOLD);
    expect(existingBook?.soldAt).toEqual(soldAt);
  });
});