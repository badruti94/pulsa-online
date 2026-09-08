export abstract class EventsGateway {
  abstract sendOrderDetail(userId: string, message: string): void;
}
