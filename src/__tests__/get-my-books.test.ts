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

describe("GET /me/books", () => {
  const ENDPOINT = "/me/books";

  test("Given an authenticated user with books, their books are returned", async () => {
    await createUser();
    const accessToken = await signinUser();

    const user = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    await createBook({
      title: "My First Book",
      ownerId: user.id,
    });

    await createBook({
      title: "My Second Book",
      ownerId: user.id,
    });

    const response = await request(app)
      .get(ENDPOINT)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);

    expect(response.body.books).toHaveLength(2);

    expect(response.body.books).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "My First Book",
          ownerId: user.id,
        }),
        expect.objectContaining({
          title: "My Second Book",
          ownerId: user.id,
        }),
      ]),
    );
  });

  test("Given books from different users, only the authenticated user's books are returned", async () => {
    await createUser();
    const accessToken = await signinUser();

    const authenticatedUser = await prisma.user.findUniqueOrThrow({
      where: {
        email: TEST_USER.email,
      },
    });

    const otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: "other-user@test.com",
        password: "hashed-test-password",
      },
    });

    await createBook({
      title: "My Book",
      ownerId: authenticatedUser.id,
    });

    await createBook({
      title: "Another User Book",
      ownerId: otherUser.id,
    });

    const response = await request(app)
      .get(ENDPOINT)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);

    expect(response.body.books).toHaveLength(1);

    expect(response.body.books[0]).toEqual(
      expect.objectContaining({
        title: "My Book",
        ownerId: authenticatedUser.id,
      }),
    );

    expect(
      response.body.books.some(
        (book: { title: string }) =>
          book.title === "Another User Book",
      ),
    ).toBe(false);
  });

  test("Given an authenticated user without books, an empty array is returned", async () => {
    await createUser();
    const accessToken = await signinUser();

    const response = await request(app)
      .get(ENDPOINT)
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.books).toEqual([]);
  });

  test("Given no authentication token, the request is rejected", async () => {
    const response = await request(app).get(ENDPOINT);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Authentication token is required",
    });
  });

  test("Given an invalid authentication token, the request is rejected", async () => {
    const response = await request(app)
      .get(ENDPOINT)
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid or expired authentication token",
    });
  });
});