import { HttpOkProductsResponseDto } from '../product.dto';
import { SupplierServicesResponse } from 'src/Commons/interface/supplier';

describe('Product DTO', () => {
  describe('HttpOkProductsResponDto', () => {
    it('should create HttpOkProductsResponDto object correctly', () => {
      // Arrange
      const data: SupplierServicesResponse[] = [
        { code: 'T1', name: 'Three 1.000', price: 1530, status: 'empty' },
      ];

      // Action
      const dto = new HttpOkProductsResponseDto();
      dto.message = 'Daftar produk berhasil didapatkan';
      dto.data = data;

      // Assert
      expect(dto.message).toEqual('Daftar produk berhasil didapatkan');
      expect(dto.data).toHaveLength(1);
      expect(dto.data[0].code).toEqual('T1');
      expect(Object.keys(dto)).toEqual(['message', 'data']);
    });

    it('should represent an empty product list', () => {
      // Action
      const dto = new HttpOkProductsResponseDto();
      dto.message = 'Daftar produk berhasil didapatkan';
      dto.data = [];

      // Assert
      expect(dto.data).toHaveLength(0);
    });
  });
});
