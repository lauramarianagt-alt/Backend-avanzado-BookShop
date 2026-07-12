import { DomainEvent } from "./DomainEvent";

export interface BookSoldEventData {
  bookId: number;
  title: string;
  sellerEmail: string;
  buyerEmail: string;
}

export class BookSoldEvent extends DomainEvent {
  readonly name = "book.sold";

  constructor(
    public readonly data: BookSoldEventData,
  ) {
    super();
  }
}