import request from "supertest";

import { app } from "../../api";

export const TEST_USER = {
  name: "Test User",
  email: "test-user@domain.com",
  password: "Password123*",
};

type CreateUserOverrides = Partial<typeof TEST_USER>;

export async function createUser(
  overrides: CreateUserOverrides = {},
) {
  const userData = {
    ...TEST_USER,
    ...overrides,
  };

  const response = await request(app)
    .post("/authentication/signup")
    .send(userData);

  if (response.status !== 201) {
    throw new Error(
      `createUser falló con status ${response.status}: ${JSON.stringify(
        response.body,
      )}`,
    );
  }

  return response.body;
}