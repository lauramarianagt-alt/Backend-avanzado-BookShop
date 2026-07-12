import cron from "node-cron";

import { PrismaBookRepository } from "../database/PrismaBookRepository";
import { PrismaUserRepository } from "../database/PrismaUserRepository";
import { NodemailerEmailService } from "./NodemailerEmailService";
import { SendPriceReviewSuggestionsUseCase } from "../../domain/book/use-cases/SendPriceReviewSuggestionsUseCase";

const bookRepository = new PrismaBookRepository();
const userRepository = new PrismaUserRepository();
const emailService = new NodemailerEmailService();

const useCase = new SendPriceReviewSuggestionsUseCase(
  bookRepository,
  userRepository,
  emailService,
);

cron.schedule("* * * * *", async () => {
  console.log("Running weekly price review scheduler...");

  await useCase.execute();
});