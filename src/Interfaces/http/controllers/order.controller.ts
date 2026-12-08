import {
  Body,
  Controller,
  Get,
  Headers as NestHeaders,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  CreateOrderDto,
  HttpOkCreateOrderResponseDto,
  HttpOkOrderPaginationResponseDto,
  HttpOkOrderResponseDto,
  HttpOkStatusResponseDto,
} from 'src/Aplications/dto/order.dto';
import {
  WebhookPaymentDto,
  WebhookSupplierDto,
} from 'src/Aplications/dto/webhook.dto';
import { OrderUseCase } from 'src/Aplications/use_case/order.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import {
  createOrderSchema,
  IdParamsSchema,
  ordersQuerySchema,
  webhookPaymentSchema,
  webhookSupplierSchema,
} from 'src/Interfaces/validations/order.validation';

@ApiTags('Order')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderUseCase: OrderUseCase) {}

  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Melakukan pemesanan dan mendapatkan QR Code untuk pembayaran',
  })
  @ApiCreatedResponse({ type: HttpOkCreateOrderResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async postOrder(
    @Body(new ZodValidationPipe(createOrderSchema))
    createOrderDto: CreateOrderDto,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.createOrderAndGetPayment(
      userId,
      createOrderDto,
    );

    const responseOk: HttpOkDto<{ orderId: string }> = {
      message: 'Order berhasil dibuat',
      data,
    };
    return responseOk;
  }

  @Get()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mengambil daftar order' })
  @ApiOkResponse({ type: HttpOkOrderPaginationResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOrders(
    @Request() request: RequestWithUser,
    @Query(new ZodValidationPipe(ordersQuerySchema)) query: OrderQueryParams,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getOrders(userId, query);

    const responseOk: HttpOkDto<PaginationResult<OrdersResult>> = {
      message: 'Daftar order berhasil didapatkan',
      data,
    };
    return responseOk;
  }

  @Get(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mengambil detail pesanan berdasarkan ID' })
  @ApiParam({ name: 'id', example: '9ab659f3-12c0-41b0-bdfb-863102907d76' })
  @ApiOkResponse({ type: HttpOkOrderResponseDto })
  @ApiNotFoundResponse({ description: 'Pesanan tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getOrderById(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getOrderById(id, userId);

    const responseOk: HttpOkDto<OrderResult> = {
      message: 'Data Order berhasil didapatkan',
      data,
    };
    return responseOk;
  }

  @Get(':id/status')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mengambil status pesanan berdasarkan ID' })
  @ApiParam({ name: 'id', example: '9ab659f3-12c0-41b0-bdfb-863102907d76' })
  @ApiOkResponse({ type: HttpOkStatusResponseDto })
  @ApiNotFoundResponse({ description: 'Pesanan tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getStatus(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.orderUseCase.getStatus(id, userId);

    const responseOk: HttpOkDto<{
      paymentStatus: string | null;
      deliveredStatus: string | null;
    }> = {
      message: 'Status berhasil didapatkan',
      data,
    };
    return responseOk;
  }

  @Post('webhook/payment')
  @ApiOperation({ summary: 'Webhook pembayaran dari payment gateway' })
  @ApiOkResponse({ description: 'Webhook diterima' })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  async webhookPayment(
    @Body(new ZodValidationPipe(webhookPaymentSchema))
    webhookDto: WebhookPaymentDto,
    @NestHeaders('x-webhook-secret') signature?: string,
  ) {
    const result = await this.orderUseCase.deliverOrder(webhookDto, signature);

    const responseOk: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };
    return responseOk;
  }

  @Post('webhook/supplier')
  @ApiOperation({ summary: 'Webhook status dari supplier' })
  @ApiOkResponse({ description: 'Webhook diterima' })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  async webhookSupplier(
    @Body(new ZodValidationPipe(webhookSupplierSchema))
    webhookDto: WebhookSupplierDto,
    @NestHeaders('x-webhook-secret') signature?: string,
  ) {
    const result = await this.orderUseCase.sendStatus(webhookDto, signature);

    const responseOk: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };
    return responseOk;
  }
}
