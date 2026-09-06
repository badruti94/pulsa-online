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
import { WalletPakasir } from './Infrastructures/service/wallet-pakasir';
import { HttpModule } from '@nestjs/axios';
import { CategoryTypeOrmEntity } from './Infrastructures/entities/category.entity';
import { CategoryModule } from './Infrastructures/modules/category.module';
import { OrderTypeOrmEntity } from './Infrastructures/entities/order.entity';
import { OrderModule } from './Infrastructures/modules/order.module';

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
          limit: 3,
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

        return {
          stores: [new KeyvRedis(`redis://${host}:${port}`)],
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
    WalletPakasir,
  ],
  controllers: [SystemController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
