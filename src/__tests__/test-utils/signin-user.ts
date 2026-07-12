import request from "supertest";

import { app } from "../../api";
import { TEST_USER } from "./create-user";

type SigninUserOverrides = {
  email?: string;
  password?: string;
};

export async function signinUser(
  overrides: SigninUserOverrides = {},
): Promise<string> {
  const response = await request(app)
    .post("/authentication/signin")
    .send({
      email: TEST_USER.email,
      password: TEST_USER.password,
      ...overrides,
    });

  if (response.status !== 200) {
    throw new Error(
      `signinUser falló con status ${response.status}: ${JSON.stringify(
        response.body,
      )}`,
    );
  }

  const token =
    response.body.accessToken ??
    response.body.token;

  if (!token) {
    throw new Error(
      `signinUser no devolvió token. Respuesta: ${JSON.stringify(
        response.body,
      )}`,
    );
  }

  return token;
}