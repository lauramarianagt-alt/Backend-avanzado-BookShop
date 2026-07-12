import { BookStatus } from "@prisma/client";

import { prisma } from "./prisma-client";

type CreateBookOverrides = {
  title?: string;
  description?: string;
  price?: number;
  author?: string;
  status?: BookStatus;
  soldAt?: Date | null;
  ownerId?: number;
};

export async function createBook(
  overrides: CreateBookOverrides = {},
) {
  let ownerId = overrides.ownerId;

  if (ownerId === undefined) {
    const owner = await prisma.user.create({
      data: {
        name: "Book Owner",
        email: `book-owner-${crypto.randomUUID()}@test.com`,
        password: "hashed-test-password",
      },
    });

    ownerId = owner.id;
  }

  return prisma.book.create({
    data: {
      title: "Test Book",
      description: "Test book description",
      price: 29.99,
      author: "Test Author",
      status: BookStatus.PUBLISHED,
      soldAt: null,
      ...overrides,
      ownerId,
    },
  });
}