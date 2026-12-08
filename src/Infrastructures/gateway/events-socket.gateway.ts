import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Server, Socket } from 'socket.io';
import { EventsGateway } from 'src/Aplications/gateway/events.gateway';
import { JwtPayload } from 'src/Commons/interface/auth';
import { Logger } from 'winston';

@Injectable()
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

  private readonly jwt = new JwtService();

  constructor(
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {
    super();
  }

  async handleConnection(client: Socket): Promise<void> {
    const token = this.getToken(client);

    if (!token) {
      this.logger.warn(`Koneksi tanpa token ditolak: ${client.id}`);
      client.disconnect(true);
      return;
    }

    let payload: JwtPayload;
    try {
      payload = this.jwt.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('JWT_SECRET') as string,
      });
    } catch {
      this.logger.warn(`Koneksi dengan token tidak sah ditolak: ${client.id}`);
      client.disconnect(true);
      return;
    }

    if (!payload.sub) {
      this.logger.warn(`Token tanpa sub ditolak: ${client.id}`);
      client.disconnect(true);
      return;
    }

    this.logger.info(`Client terhubung: ${client.id} (user:${payload.sub})`);
    await client.join(`user:${payload.sub}`);
  }

  private getToken(client: Socket): string | undefined {
    const auth = client.handshake.auth as { token?: string } | undefined;
    if (auth?.token) return auth.token;

    const header = client.handshake.headers.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer '))
      return header.slice(7);

    return undefined;
  }

  sendOrderDetail(userId: string, message: string): void {
    this.server
      .to(`user:${userId}`)
      .emit('order.detail', { message, timestamp: new Date() });
  }
}
