import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { RequestIdMiddleware } from './Infrastructures/http/middlewares/request-id.middleware';
import { LoggerMiddleware } from './Infrastructures/http/middlewares/logger.middleware';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserTypeOrmEntity } from './Infrastructures/entities/user.entity';
import { ProductModule } from './Infrastructures/modules/product.module';
import { AuthModule } from './Infrastructures/modules/auth.module';
import { CacheModule } from '@nestjs/cache-manager';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import KeyvRedis from '@keyv/redis';
import { APP_GUARD } from '@nestjs/core';
import { SystemController } from './Interfaces/http/controllers/system.controller';
import { RefreshTypeOrmEntity } from './Infrastructures/entities/refresh.entity';
import { EventsGatewaySocket } from './Infrastructures/gateway/events-socket.gateway';
import { HttpModule } from '@nestjs/axios';
import { CategoryTypeOrmEntity } from './Infrastructures/entities/category.entity';
import { CategoryModule } from './Infrastructures/modules/category.module';
import { OrderTypeOrmEntity } from './Infrastructures/entities/order.entity';
import { OrderModule } from './Infrastructures/modules/order.module';
import { WalletSimulator } from './Infrastructures/service/wallet-simulator';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 1000,
          limit: 10,
        },
        {
          name: 'medium',
          ttl: 10000,
          limit: 20,
        },
        {
          name: 'long',
          ttl: 60000,
          limit: 100,
        },
      ],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        ssl: configService.get<boolean>('DB_USE_SSL', false),
        entities: [
          UserTypeOrmEntity,
          RefreshTypeOrmEntity,
          CategoryTypeOrmEntity,
          OrderTypeOrmEntity,
        ],
      }),
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('REDIS_HOST', 'localhost');
        const port = configService.get<number>('REDIS_PORT', 6379);
        const username = configService.get<string>('REDIS_USERNAME', '');
        const password = configService.get<string>('REDIS_PASSWORD', '');
        const useSsl = configService.get<boolean>('REDIS_USE_SSL', false);

        return {
          stores: [
            new KeyvRedis(
              `${useSsl ? 'rediss' : 'redis'}://${username}:${password}@${host}:${port}`,
            ),
          ],
        };
      },
    }),
    CategoryModule,
    ProductModule,
    AuthModule,
    HttpModule,
    OrderModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    EventsGatewaySocket,
    WalletSimulator,
  ],
  controllers: [SystemController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
