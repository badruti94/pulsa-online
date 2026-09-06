import { Inject } from '@nestjs/common';
import {
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Server, Socket } from 'socket.io';
import { EventsGateway } from 'src/Aplications/gateway/events.gateway';
import { Logger } from 'winston';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGatewaySocket
  extends EventsGateway
  implements OnGatewayConnection
{
  @WebSocketServer()
  server: Server;

  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    super();
  }

  async handleConnection(client: Socket): Promise<void> {
    this.logger.info(`Client terhubung: ${client.id}`);

    const userId = client.handshake.headers.user_id as string;
    await client.join(`user:${userId}`);
  }

  sendOrderDetail(userId: string, message: string): void {
    this.server
      .to(`user:${userId}`)
      .emit('order.detail', { message, timestamp: new Date() });
  }
}
