import { User } from '../User';

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

export interface UserRepository {
  create(input: CreateUserInput): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
}
