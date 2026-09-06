import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  UsePipes,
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
  CreateCategoryDto,
  HttpOkCategoriesResponseDto,
  HttpOkCategoryResponseDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { CategoryUseCase } from 'src/Aplications/use_case/category.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { Category } from 'src/Domains/entities/category.entity';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import {
  createCategorySchema,
  IdParamsSchema,
  updateCategorySchema,
} from 'src/Interfaces/validations/category.validation';

@ApiTags('Kategori')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryUseCase: CategoryUseCase) {}

  @Post()
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Membuat kategori baru (Khusus Admin)' })
  @ApiCreatedResponse({
    description: 'Kategori berhasil ditambahkan',
    type: HttpOkCategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(createCategorySchema))
  async createCategory(@Body() categoryDto: CreateCategoryDto) {
    const data = await this.categoryUseCase.create(categoryDto);
    const responseOk: HttpOkDto<Category> = {
      message: 'Kategori berhasil ditambahkan',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Mengambil daftar kategori' })
  @ApiOkResponse({
    description: 'Daftar kategori berhasil diambil',
    type: HttpOkCategoriesResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Kategori tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getCategories() {
    const data = await this.categoryUseCase.get();
    const responseOk: HttpOkDto<Category[]> = {
      message: 'Daftar kategori berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Put(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Mengubah data kategori (Khusus Admin)' })
  @ApiParam({ name: 'id', example: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f' })
  @ApiOkResponse({
    description: 'Kategori berhasil diubah',
    type: HttpOkCategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Kategori tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async updateCategory(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Body(new ZodValidationPipe(updateCategorySchema))
    categoryDto: UpdateCategoryDto,
  ) {
    const data = await this.categoryUseCase.update(id, categoryDto);
    const responseOk: HttpOkDto<Category | null> = {
      message: 'Kategori berhasil diubah',
      data,
    };

    return responseOk;
  }

  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Menghapus data kategori (Khusus Admin)' })
  @ApiParam({ name: 'id', example: 'e52b3b37-db80-4f43-af6d-3fe1e4b9193f' })
  @ApiOkResponse({
    description: 'Kategori berhasil dihapus',
    type: HttpOkCategoryResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Kategori tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteCategory(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.categoryUseCase.delete(id);
    const responseOk: HttpOkDto<Category | null> = {
      message: 'Kategori berhasil dihapus',
      data,
    };

    return responseOk;
  }
}
