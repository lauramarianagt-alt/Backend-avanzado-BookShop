import { Book, BookStatus } from '../Book';
import { BookRepository } from '../repositories/BookRepository';
import { BookSoldEvent } from '../../shared/BookSoldEvent';
import { EventBus } from '../../shared/EventBus';
import { UserRepository } from '../../user/repositories/UserRepository';

export interface BuyBookUseCaseInput {
  bookId: number;
  buyerId: number;
}

export class BuyBookUseCase {
  constructor(
    private readonly repository: BookRepository,
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(input: BuyBookUseCaseInput): Promise<Book> {
    const book = await this.repository.findById(input.bookId);

    if (!book) {
      throw new Error('Book not found');
    }

    if (book.status === BookStatus.SOLD) {
      throw new Error('Book has already been sold');
    }

    if (book.ownerId === input.buyerId) {
      throw new Error('You cannot buy your own book');
    }

    const seller = await this.userRepository.findById(book.ownerId);

    if (!seller) {
      throw new Error('Seller not found');
    }

    const buyer = await this.userRepository.findById(input.buyerId);

    if (!buyer) {
      throw new Error('Buyer not found');
    }

    const purchasedBook = await this.repository.buy({
      id: input.bookId,
      soldAt: new Date(),
    });

    await this.eventBus.publish(
      new BookSoldEvent({
        bookId: purchasedBook.id,
        title: purchasedBook.title,
        sellerEmail: seller.email,
        buyerEmail: buyer.email,
      }),
    );

    return purchasedBook;
  }
}
