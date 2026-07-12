import { BookRepository } from "../repositories/BookRepository";
import { UserRepository } from "../../user/repositories/UserRepository";
import { EmailService } from "../../shared/EmailService";

export class SendPriceReviewSuggestionsUseCase {
  constructor(
    private readonly bookRepository: BookRepository,
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}

  async execute(): Promise<void> {
    const sevenDaysAgo = new Date();

    sevenDaysAgo.setDate(
      sevenDaysAgo.getDate() - 7,
    );

    const books =
      await this.bookRepository.findPublishedOlderThan(
        sevenDaysAgo,
      );

    for (const book of books) {
      const owner = await this.userRepository.findById(
        book.ownerId,
      );

      if (!owner) {
        continue;
      }

      await this.emailService.send({
        to: owner.email,
        subject: `Review the price of "${book.title}"`,
        text:
          `Your book "${book.title}" has been published ` +
          "for more than 7 days. Consider reviewing or lowering its price.",
        html: `
          <h1>Price review suggestion</h1>
          <p>
            Your book <strong>${book.title}</strong>
            has been published for more than 7 days.
          </p>
          <p>
            Consider reviewing or lowering its price
            to increase the chances of selling it.
          </p>
        `,
      });
    }
  }
}