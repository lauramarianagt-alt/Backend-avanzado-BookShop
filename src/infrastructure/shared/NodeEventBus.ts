import { EventEmitter } from "node:events";

import { DomainEvent } from "../../domain/shared/DomainEvent";
import {
  EventBus,
  EventHandler,
} from "../../domain/shared/EventBus";

export class NodeEventBus implements EventBus {
  private readonly emitter = new EventEmitter();

  subscribe(
    eventName: string,
    handler: EventHandler,
  ): void {
    this.emitter.on(eventName, handler);
  }

  async publish(event: DomainEvent): Promise<void> {
    const handlers = this.emitter.listeners(
      event.name,
    ) as EventHandler[];

    await Promise.all(
      handlers.map((handler) => handler(event)),
    );
  }
}