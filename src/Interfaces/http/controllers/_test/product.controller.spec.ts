import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { BadRequestException } from '@nestjs/common';
import { ProductController } from '../product.controller';
import { ProductUseCase } from 'src/Aplications/use_case/product.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';

type Handler = (...args: never[]) => unknown;
const proto = ProductController.prototype as unknown as Record<string, Handler>;
const reflector = new Reflector();

describe('ProductController', () => {
  const mockProductUseCase = {
    get: jest.fn(),
  };

  let controller: ProductController;
  let usecase: typeof mockProductUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        {
          provide: ProductUseCase,
          useValue: mockProductUseCase,
        },
      ],
    }).compile();

    controller = module.get<ProductController>(ProductController);
    usecase = module.get(ProductUseCase);
  });

  describe('GET /products', () => {
    it('should return the product list', async () => {
      // Arrange
      const services: SupplierServicesResponse[] = [
        { code: 'T1', name: 'Three 1.000', price: 1530, status: 'available' },
      ];
      usecase.get.mockResolvedValue(services);

      // Action
      const result = await controller.getProducts(
        '081234567890',
        'pulsa-reguler',
      );

      // Assert
      expect(result).toStrictEqual({
        message: 'Daftar produk berhasil didapatkan',
        data: services,
      });
      expect(usecase.get).toHaveBeenCalledWith('081234567890', 'pulsa-reguler');
    });

    it('should return an empty list for an unknown brand', async () => {
      // Arrange
      usecase.get.mockResolvedValue([]);

      // Action
      const result = await controller.getProducts('0299123456', 'pulsa');

      // Assert
      expect(result.data).toEqual([]);
    });

    it('should propagate a bad request error from the use case', async () => {
      // Arrange
      usecase.get.mockRejectedValue(new BadRequestException('brand unknown'));

      // Action & Assert
      await expect(
        controller.getProducts('081234567890', 'pulsa-reguler'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('route metadata', () => {
    it('should require the user role and guards', () => {
      // Assert
      expect(reflector.get<string[]>(Roles, proto.getProducts)).toEqual([
        'user',
      ]);
      expect(
        reflector.get<unknown[]>('__guards__', proto.getProducts),
      ).toContain(JwtAuthGuard);
      expect(
        reflector.get<unknown[]>('__guards__', proto.getProducts),
      ).toContain(RolesGuard);
    });
  });
});
