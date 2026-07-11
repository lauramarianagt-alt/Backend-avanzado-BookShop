import { User } from "../User";
import { CreateUserInput, UserRepository } from "../repositories/UserRepository";

export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    const user = await this.userRepository.create(input);

    return user;
  }
}