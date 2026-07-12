import { BookSoldSubscriber } from "../../domain/shared/BookSoldSubscriber";

import { NodeEventBus } from "./NodeEventBus";
import { NodemailerEmailService } from "./NodemailerEmailService";

export const eventBus = new NodeEventBus();
export const emailService = new NodemailerEmailService();

const bookSoldSubscriber = new BookSoldSubscriber(
  eventBus,
  emailService,
);

bookSoldSubscriber.subscribe();