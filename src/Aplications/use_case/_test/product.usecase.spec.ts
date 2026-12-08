import { Test, TestingModule } from '@nestjs/testing';
import { ProductUseCase } from '../product.usecase';
import { Supplier } from 'src/Aplications/service/supplier';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';

describe('ProductUseCase', () => {
  const mockSupplier = {
    buy: jest.fn(),
    getStatus: jest.fn(),
    getServices: jest.fn(),
  };

  let usecase: ProductUseCase;
  let supplier: typeof mockSupplier;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductUseCase,
        {
          provide: Supplier,
          useValue: mockSupplier,
        },
      ],
    }).compile();

    usecase = module.get<ProductUseCase>(ProductUseCase);
    supplier = module.get(Supplier);
  });

  describe('get', () => {
    it('should return products for a known phone prefix', async () => {
      // Arrange
      const services: SupplierServicesResponse[] = [
        { code: 'T1', name: 'Three 1.000', price: 1530, status: 'available' },
      ];
      supplier.getServices.mockResolvedValue(services);

      // Action
      const result = await usecase.get('081234567890', 'pulsa-reguler');

      // Assert
      expect(result).toBe(services);
      expect(supplier.getServices).toHaveBeenCalledWith(
        'TELKOMSEL',
        'pulsa-reguler',
      );
    });

    it('should normalize a +62 phone prefix', async () => {
      // Arrange
      supplier.getServices.mockResolvedValue([]);

      // Action
      await usecase.get('+62812345678', 'pulsa-reguler');

      // Assert
      expect(supplier.getServices).toHaveBeenCalledWith(
        'TELKOMSEL',
        'pulsa-reguler',
      );
    });

    it('should return an empty list for an unknown brand', async () => {
      // Arrange & Action
      const result = await usecase.get('0299123456', 'pulsa-reguler');

      // Assert
      expect(result).toEqual([]);
      expect(supplier.getServices).not.toHaveBeenCalled();
    });

    it('should propagate supplier errors', async () => {
      // Arrange
      supplier.getServices.mockRejectedValue(new Error('supplier down'));

      // Action & Assert
      await expect(
        usecase.get('081234567890', 'pulsa-reguler'),
      ).rejects.toThrow('supplier down');
    });
  });
});
