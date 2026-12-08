import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import { HttpOkProductsResponseDto } from 'src/Aplications/dto/product.dto';
import { ProductUseCase } from 'src/Aplications/use_case/product.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import {
  phoneNumberSchema,
  typeSchema,
} from 'src/Interfaces/validations/product.validation';

@ApiTags('Produk')
@Controller('products')
export class ProductController {
  constructor(private readonly productUseCase: ProductUseCase) {}

  @Get('')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mengambil daftar produk' })
  @ApiOkResponse({ type: HttpOkProductsResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @ApiQuery({ name: 'phone_number', example: '089812135487' })
  @ApiQuery({ name: 'type', example: 'pulsa-reguler' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getProducts(
    @Query('phone_number', new ZodValidationPipe(phoneNumberSchema))
    phoneNumber: string,
    @Query('type', new ZodValidationPipe(typeSchema)) type: string,
  ) {
    const data = await this.productUseCase.get(phoneNumber, type);
    const responseOk: HttpOkDto<SupplierServicesResponse[]> = {
      message: 'Daftar produk berhasil didapatkan',
      data,
    };

    return responseOk;
  }
}
