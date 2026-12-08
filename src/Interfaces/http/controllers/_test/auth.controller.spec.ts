import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from '../auth.controller';
import { AuthUseCase } from 'src/Aplications/use_case/auth.usecase';
import {
  ForgetPasswordDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from 'src/Aplications/dto/auth.dto';
import { HttpOkDto } from 'src/Aplications/dto';

type Handler = (...args: never[]) => unknown;
const proto = AuthController.prototype as unknown as Record<string, Handler>;
const reflector = new Reflector();

describe('AuthController', () => {
  const mockAuthUseCase = {
    register: jest.fn(),
    verifyRegister: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    requestForgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    logout: jest.fn(),
  };

  let controller: AuthController;
  let usecase: typeof mockAuthUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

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
      expect(usecase.register).toHaveBeenCalledWith(registerDto);
    });

    it('should propagate use case errors', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      usecase.register.mockRejectedValue(
        new UnauthorizedException('too many requests'),
      );

      // Action & Assert
      await expect(controller.register(registerDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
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

    it('should propagate wrong otp errors', async () => {
      // Arrange
      const verifyRegister: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '878778',
      };
      usecase.verifyRegister.mockRejectedValue(
        new UnauthorizedException('wrong otp'),
      );

      // Action & Assert
      await expect(
        controller.verifyRegister(verifyRegister),
      ).rejects.toBeInstanceOf(UnauthorizedException);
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
        id: 'user-1',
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

    it('should propagate invalid credentials errors', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };
      usecase.login.mockRejectedValue(
        new UnauthorizedException('invalid credentials'),
      );

      // Action & Assert
      await expect(controller.login(loginDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });

  describe('POST /auth/refresh', () => {
    it('should return the rotated token and refreshToken', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refreshToken.aiu',
      };

      const httpResponseOk: HttpOkDto<{
        token: string;
        refreshToken: string;
      }> = {
        message: 'Token baru berhasil dibuat',
        data: { token: 'token.aiu', refreshToken: 'newRefresh.aiu' },
      };

      usecase.refresh.mockResolvedValue({
        token: 'token.aiu',
        refreshToken: 'newRefresh.aiu',
      });

      // Action
      const result = await controller.refresh(refreshDto);

      // Assert
      expect(result).toStrictEqual(httpResponseOk);
      expect(result.data.refreshToken).toEqual('newRefresh.aiu');
    });

    it('should propagate invalid refresh token errors', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refreshToken.aiu',
      };
      usecase.refresh.mockRejectedValue(
        new UnauthorizedException('Invalid refresh token'),
      );

      // Action & Assert
      await expect(controller.refresh(refreshDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });

  describe('POST /auth/forget-password', () => {
    it('should request a password reset', async () => {
      // Arrange
      const forgotPasswordDto: ForgetPasswordDto = {
        email: 'maudy@test.id',
      };
      usecase.requestForgotPassword.mockResolvedValue({
        message: 'OTP Sent. Please check email',
      });

      // Action
      const result = await controller.forgetPassword(forgotPasswordDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'OTP Sent. Please check email',
        data: null,
      });
      expect(usecase.requestForgotPassword).toHaveBeenCalledWith(
        forgotPasswordDto,
      );
    });
  });

  describe('POST /auth/reset-password', () => {
    it('should reset the password', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '878778',
        new_password: 'password2',
      };
      usecase.resetPassword.mockResolvedValue({
        message: 'Password updated successfully',
      });

      // Action
      const result = await controller.resetPassword(resetPasswordDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'Password updated successfully',
        data: null,
      });
    });
  });

  describe('POST /auth/logout', () => {
    it('should log the user out', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refreshToken.aiu' };
      usecase.logout.mockResolvedValue({
        message: 'User logout successfully',
      });

      // Action
      const result = await controller.logout(refreshDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'User logout successfully',
        data: null,
      });
      expect(usecase.logout).toHaveBeenCalledWith(refreshDto);
    });
  });

  describe('route metadata', () => {
    it('should throttle register at 10 requests / 10 minutes (long)', () => {
      // Assert
      expect(reflector.get<number>('THROTTLER:LIMITlong', proto.register)).toBe(
        10,
      );
      expect(reflector.get<number>('THROTTLER:TTLlong', proto.register)).toBe(
        600000,
      );
    });

    it('should throttle login and refresh at 20 requests / 10 minutes (long)', () => {
      // Assert
      expect(reflector.get<number>('THROTTLER:LIMITlong', proto.login)).toBe(
        20,
      );
      expect(reflector.get<number>('THROTTLER:LIMITlong', proto.refresh)).toBe(
        20,
      );
      expect(
        reflector.get<number>('THROTTLER:LIMITlong', proto.verifyRegister),
      ).toBe(20);
    });

    it('should throttle forget-password at 5 requests / 10 minutes (long)', () => {
      // Assert
      expect(
        reflector.get<number>('THROTTLER:LIMITlong', proto.forgetPassword),
      ).toBe(5);
      expect(
        reflector.get<number>('THROTTLER:TTLlong', proto.forgetPassword),
      ).toBe(600000);
    });

    it('should throttle reset-password at 10 requests / 10 minutes (long)', () => {
      // Assert
      expect(
        reflector.get<number>('THROTTLER:LIMITlong', proto.resetPassword),
      ).toBe(10);
    });

    it('should not protect auth routes with role guards', () => {
      // Assert
      expect(
        reflector.get<unknown[]>('__guards__', proto.login),
      ).toBeUndefined();
      expect(
        reflector.get<unknown[]>('__guards__', proto.register),
      ).toBeUndefined();
    });
  });
});
