export enum BookStatus {
  PUBLISHED = 'PUBLISHED',
  SOLD = 'SOLD',
}

export interface BookProps {
  id: number;
  title: string;
  description: string;
  price: number;
  author: string;
  status: BookStatus;
  ownerId: number;
  soldAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Book {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly author: string;
  readonly status: BookStatus;
  readonly ownerId: number;
  readonly soldAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: BookProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.price = props.price;
    this.author = props.author;
    this.status = props.status;
    this.ownerId = props.ownerId;
    this.soldAt = props.soldAt;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
