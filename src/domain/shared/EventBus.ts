import { DomainEvent } from "./DomainEvent";

export type EventHandler = (
  event: DomainEvent,
) => Promise<void>;

export interface EventBus {
  publish(event: DomainEvent): Promise<void>;

  subscribe(
    eventName: string,
    handler: EventHandler,
  ): void;
}
