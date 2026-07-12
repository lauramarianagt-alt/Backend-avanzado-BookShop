import request from "supertest";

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

describe("PUT /books/:id", () => {
  test("Given the book owner and valid data, the book is updated", async () => {
    await createUser();
    const accessToken = await signinUser();

    const owner = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const book = await createBook({
      ownerId: owner.id,
      title: "Old title",
      description: "Old description",
      price: 10,
      author: "Old author",
    });

    const response = await request(app)
      .put(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Updated title",
        description: "Updated description",
        price: 25.5,
        author: "Updated author",
      });

    expect(response.status).toBe(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: book.id,
        title: "Updated title",
        description: "Updated description",
        price: 25.5,
        author: "Updated author",
        ownerId: owner.id,
      }),
    );

    const updatedBook = await prisma.book.findUnique({
      where: {
        id: book.id,
      },
    });

    expect(updatedBook).not.toBeNull();
    expect(updatedBook?.title).toBe("Updated title");
    expect(updatedBook?.description).toBe("Updated description");
    expect(updatedBook?.price).toBe(25.5);
    expect(updatedBook?.author).toBe("Updated author");
  });

  test("Given only some fields, only those fields are updated", async () => {
    await createUser();
    const accessToken = await signinUser();

    const owner = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const book = await createBook({
      ownerId: owner.id,
      title: "Original title",
      description: "Original description",
      price: 15,
      author: "Original author",
    });

    const response = await request(app)
      .put(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Only title changed",
      });

    expect(response.status).toBe(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: book.id,
        title: "Only title changed",
        description: "Original description",
        price: 15,
        author: "Original author",
      }),
    );

    const updatedBook = await prisma.book.findUniqueOrThrow({
      where: {
        id: book.id,
      },
    });

    expect(updatedBook.title).toBe("Only title changed");
    expect(updatedBook.description).toBe("Original description");
    expect(updatedBook.price).toBe(15);
    expect(updatedBook.author).toBe("Original author");
  });

  test("Given no authentication token, the request is rejected", async () => {
    const book = await createBook({
      title: "Unchanged title",
    });

    const response = await request(app)
      .put(`/books/${book.id}`)
      .send({
        title: "Updated title",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication token is required",
    });

    const unchangedBook = await prisma.book.findUniqueOrThrow({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook.title).toBe("Unchanged title");
  });

  test("Given an invalid authentication token, the request is rejected", async () => {
    const book = await createBook({
      title: "Unchanged title",
    });

    const response = await request(app)
      .put(`/books/${book.id}`)
      .set("Authorization", "Bearer invalid-token")
      .send({
        title: "Updated title",
      });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired authentication token",
    });

    const unchangedBook = await prisma.book.findUniqueOrThrow({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook.title).toBe("Unchanged title");
  });

  test("Given an invalid book id, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .put("/books/not-a-number")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Updated title",
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Invalid book id",
    });
  });

  test("Given a nonexistent book, the request is rejected", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .put("/books/999999")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Updated title",
      });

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
        email: "other-user-update@test.com",
        password: "hashed-test-password",
      },
    });

    const book = await createBook({
      ownerId: otherUser.id,
      title: "Other user's book",
    });

    const response = await request(app)
      .put(`/books/${book.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Unauthorized update",
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "You are not allowed to edit this book",
    });

    const unchangedBook = await prisma.book.findUniqueOrThrow({
      where: {
        id: book.id,
      },
    });

    expect(unchangedBook.title).toBe("Other user's book");
  });
});