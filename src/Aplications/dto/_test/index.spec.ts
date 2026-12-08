import { HttpOkDto } from '../index';

describe('HttpOkDto', () => {
  it('should wrap a payload with a message and data', () => {
    // Arrange & Action
    const dto = new HttpOkDto<number>();
    dto.message = 'Data berhasil didapatkan';
    dto.data = 42;

    // Assert
    expect(dto.message).toEqual('Data berhasil didapatkan');
    expect(dto.data).toEqual(42);
    expect(Object.keys(dto)).toEqual(['message', 'data']);
  });

  it('should allow a null data payload', () => {
    // Arrange & Action
    const dto = new HttpOkDto<null>();
    dto.message = 'OTP Sent. Please check email';
    dto.data = null;

    // Assert
    expect(dto.data).toBeNull();
  });
});
