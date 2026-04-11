type EventHandler = (event: any) => Promise<void>;

export class EventBus {
  private listeners: Record<string, EventHandler[]> = {};

  subscribe(eventName: string, handler: EventHandler): void {
    if (!this.listeners[eventName]) {
      this.listeners[eventName] = [];
    }
    this.listeners[eventName].push(handler);
  }

  publish(eventName: string, event: any): void {
    const handlers = this.listeners[eventName] || [];
    handlers.forEach(handler => {
      handler(event).catch(err => console.error(`\n [ПОМИЛКА ОБРОБНИКА ПОДІЇ]: ${err.message}`));
    });
  }
}