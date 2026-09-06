import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth.controller';
import { AuthUseCase } from 'src/Aplications/use_case/auth.usecase';
import {
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from 'src/Aplications/dto/auth.dto';
import { HttpOkDto } from 'src/Aplications/dto';

describe('AuthController', () => {
  const mockAuthUseCase = {
    register: jest.fn(),
    verifyRegister: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
  };

  let controller: AuthController;
  let usecase: typeof mockAuthUseCase;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthUseCase,
          useValue: mockAuthUseCase,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    usecase = module.get(AuthUseCase);
  });

  describe('POST /auth/register', () => {
    it('should register user', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };

      usecase.register.mockResolvedValue({ message: 'OTP Sent', data: null });

      // Action
      const result = await controller.register(registerDto);

      // Assert
      expect(result).toStrictEqual({ message: 'OTP Sent', data: null });
    });
  });

  describe('POST /auth/register/verify', () => {
    it('should verify register', async () => {
      // Arrange
      const verifyRegister: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '878778',
      };

      const verifyRegisterResponseDto: VerifyRegisterResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      };
      const httpResponseOk: HttpOkDto<VerifyRegisterResponseDto> = {
        message: 'User berhasil registrasi',
        data: verifyRegisterResponseDto,
      };

      usecase.verifyRegister.mockResolvedValue(verifyRegisterResponseDto);

      // Action
      const result = await controller.verifyRegister(verifyRegister);

      // Assert
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/login', () => {
    it('should return token and refreshToken', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };

      const loginResponseDto: LoginResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refreshToken.aiu',
      };

      const httpResponseOk: HttpOkDto<LoginResponseDto> = {
        message: 'User berhasil login',
        data: loginResponseDto,
      };

      usecase.login.mockResolvedValue(loginResponseDto);

      // Action
      const result = await controller.login(loginDto);

      // Assert
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/refresh', () => {
    it('should return token', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refreshToken.aiu',
      };

      const httpResponseOk: HttpOkDto<{ token: string }> = {
        message: 'Token baru berhasil dibuat',
        data: { token: 'token.aiu' },
      };

      usecase.refresh.mockReturnValue({ token: 'token.aiu' });

      // Action
      const result = await controller.refresh(refreshDto);

      // Assert
      expect(result).toStrictEqual(httpResponseOk);
    });
  });
});
