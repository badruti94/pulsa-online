import { Socket } from 'socket.io';

export abstract class EventsGateway {
  abstract handleConnection(client: Socket): Promise<void>;
  abstract sendOrderDetail(userId: string, message: string): void;
}
