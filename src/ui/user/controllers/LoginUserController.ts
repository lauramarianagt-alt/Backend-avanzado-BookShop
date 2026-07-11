import { Request, Response } from "express";

import { PrismaUserRepository } from "../../../infraestructure/database/PrismaUserRepository";
import { LoginUserUseCase } from "../../../domain/user/use-cases/LoginUserUseCase";

export class LoginUserController {
  async handle(req: Request, res: Response): Promise<Response> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          message: "Email and password are required",
        });
      }

      const userRepository = new PrismaUserRepository();
      const loginUserUseCase = new LoginUserUseCase(userRepository);

      const result = await loginUserUseCase.execute({
        email,
        password,
      });

      return res.status(200).json(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected error";

      if (message === "Invalid email or password") {
        return res.status(401).json({ message });
      }

      return res.status(500).json({ message });
    }
  }
}