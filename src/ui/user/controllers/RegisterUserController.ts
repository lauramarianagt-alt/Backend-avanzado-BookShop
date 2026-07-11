import { Request, Response } from "express";
import bcrypt from "bcrypt";

import { CreateUserUseCase } from "../../../domain/user/use-cases/CreateUserUseCase";
import { PrismaUserRepository } from "../../../infraestructure/database/PrismaUserRepository";


export class RegisterUserController {
  async handle(req: Request, res: Response): Promise<Response> {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const userRepository = new PrismaUserRepository();
    const createUserUseCase = new CreateUserUseCase(userRepository);

    const user = await createUserUseCase.execute({
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  }
}