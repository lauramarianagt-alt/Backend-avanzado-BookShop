import { BookSoldEvent } from "./BookSoldEvent";
import { EmailService } from "./EmailService";
import { EventBus } from "./EventBus";

export class BookSoldSubscriber {
  constructor(
    private readonly eventBus: EventBus,
    private readonly emailService: EmailService,
  ) {}

  subscribe(): void {
    this.eventBus.subscribe(
      "book.sold",
      async (event) => {
        if (!(event instanceof BookSoldEvent)) {
          return;
        }

        await this.emailService.send({
          to: event.data.sellerEmail,
          subject: `Your book "${event.data.title}" has been sold`,
          text:
            `Your book "${event.data.title}" has been sold. ` +
            `Buyer: ${event.data.buyerEmail}.`,
          html: `
            <h1>Your book has been sold</h1>
            <p>
              Your book <strong>${event.data.title}</strong>
              has been purchased.
            </p>
            <p>Buyer: ${event.data.buyerEmail}</p>
          `,
        });
      },
    );
  }
}