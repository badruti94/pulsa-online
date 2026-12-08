import { Test, TestingModule } from '@nestjs/testing';
import { AuthUseCase } from '../auth.usecase';
import { AbstractUserRepository } from 'src/Domains/repositories/user.repository';
import { PasswordHash } from 'src/Aplications/security/password-hash';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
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
import { User } from 'src/Domains/entities/user.entity';
import { AbstractRefreshRepository } from 'src/Domains/repositories/refresh.repository';

describe('AuthUseCase', () => {
  const mockUserRepository = {
    verifyUserByEmail: jest.fn(),
    getByEmail: jest.fn(),
    create: jest.fn(),
    updatePasswordByEmail: jest.fn(),
  };
  const mockRefreshRepository = {
    verify: jest.fn(),
    add: jest.fn(),
    delete: jest.fn(),
    removeExpired: jest.fn(),
  };
  const mockPasswordHash = {
    hash: jest.fn(),
    compare: jest.fn(),
  };
  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
    decode: jest.fn(),
  };
  const mockConfigService = {
    get: jest.fn(),
  };
  const mockCacheManager = {
    set: jest.fn(),
    get: jest.fn(),
    del: jest.fn(),
  };
  const mockClient = {
    emit: jest.fn(),
  };

  let usecase: AuthUseCase;
  let userRepository: typeof mockUserRepository;
  let refreshRepository: typeof mockRefreshRepository;
  let passwordHash: typeof mockPasswordHash;
  let cacheManager: typeof mockCacheManager;
  let client: typeof mockClient;
  let jwtService: typeof mockJwtService;
  let configService: typeof mockConfigService;

  const user = new User();
  Object.assign(user, {
    id: 'user-1',
    name: 'Maudy Sukaiga',
    email: 'maudy@test.id',
    password: 'hashed_password',
    role: 'user',
  });

  const captureError = (promise: Promise<unknown>): Promise<unknown> =>
    promise.catch((error: unknown) => error);

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthUseCase,
        {
          provide: AbstractUserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: AbstractRefreshRepository,
          useValue: mockRefreshRepository,
        },
        {
          provide: PasswordHash,
          useValue: mockPasswordHash,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
        {
          provide: 'OTP_SERVICE',
          useValue: mockClient,
        },
      ],
    }).compile();

    usecase = module.get<AuthUseCase>(AuthUseCase);
    userRepository = module.get(AbstractUserRepository);
    refreshRepository = module.get(AbstractRefreshRepository);
    passwordHash = module.get(PasswordHash);
    cacheManager = module.get(CACHE_MANAGER);
    client = module.get('OTP_SERVICE');
    jwtService = module.get(JwtService);
    configService = module.get(ConfigService);

    cacheManager.get.mockResolvedValue(undefined);
    cacheManager.set.mockResolvedValue(undefined);
    cacheManager.del.mockResolvedValue(undefined);
    passwordHash.hash.mockReturnValue('hashed_password');
    passwordHash.compare.mockReturnValue(undefined);
    jwtService.sign.mockReturnValue('token');
    jwtService.decode.mockReturnValue(null);
    jwtService.verify.mockReset();
    refreshRepository.verify.mockResolvedValue(undefined);
    refreshRepository.add.mockResolvedValue(undefined);
    refreshRepository.delete.mockResolvedValue(undefined);
    refreshRepository.removeExpired.mockResolvedValue(0);
  });

  describe('register', () => {
    it('should register a new user and queue an OTP', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.verifyUserByEmail.mockResolvedValue(undefined);

      // Action
      const result = await usecase.register(registerDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'OTP Sent. Please check email',
      });
      const mockCalls = cacheManager.set.mock.calls as [
        string,
        unknown,
        number,
      ][];
      const savedOtp = mockCalls.find((p) =>
        p[0].startsWith('otp:register:'),
      ) as [string, { user: User; otp: string }, number];
      expect(savedOtp[0]).toEqual('otp:register:maudy@test.id');
      expect(savedOtp[1].otp).toMatch(/^\d{6}$/);
      expect(savedOtp[2]).toEqual(5 * 60 * 1000);
      expect(client.emit).toHaveBeenCalledWith('otp.email', {
        email: 'maudy@test.id',
        otp: savedOtp[1].otp,
      });
    });

    it('should hash the password and force the role to user', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.verifyUserByEmail.mockResolvedValue(undefined);

      // Action
      await usecase.register(registerDto);

      // Assert
      expect(passwordHash.hash).toHaveBeenCalledWith('password1');
      const mockCalls = cacheManager.set.mock.calls as [
        string,
        unknown,
        number,
      ][];
      const savedOtp = mockCalls.find((p) =>
        p[0].startsWith('otp:register:'),
      ) as [string, { user: User; otp: string }, number];
      expect(savedOtp[1].user.role).toEqual('user');
      expect(savedOtp[1].user.password).toEqual('hashed_password');
    });

    it('should still register when the OTP queue is down', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.verifyUserByEmail.mockResolvedValue(undefined);
      client.emit.mockImplementation(() => {
        throw new Error('queue down');
      });

      // Action
      const result = await usecase.register(registerDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'OTP Sent. Please check email',
      });
    });

    it('should reject when the email is already registered', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.verifyUserByEmail.mockRejectedValue(
        new ConflictException('Email tidak tersedia'),
      );

      // Action & Assert
      await expect(usecase.register(registerDto)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(passwordHash.hash).not.toHaveBeenCalled();
      expect(client.emit).not.toHaveBeenCalled();
    });

    it('should reject with 429 when the OTP send limit is exceeded', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      cacheManager.get.mockResolvedValue(5);

      // Action
      const error = await captureError(usecase.register(registerDto));

      // Assert
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(429);
      expect(userRepository.verifyUserByEmail).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should return login information with token and refresh token', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.getByEmail.mockResolvedValue(user);

      // Action
      const result = await usecase.login(loginDto);

      // Assert
      expect(result).toBeInstanceOf(LoginResponseDto);
      expect(result).toStrictEqual(
        new LoginResponseDto({
          ...user,
          token: 'token',
          refreshToken: 'token',
        }),
      );
      expect(refreshRepository.add).toHaveBeenCalledWith(
        'token',
        expect.any(Date),
      );
      expect(refreshRepository.removeExpired).toHaveBeenCalled();
    });

    it('should not include the password in the login response', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.getByEmail.mockResolvedValue(user);

      // Action
      const result = await usecase.login(loginDto);

      // Assert
      expect('password' in result).toBe(false);
      expect(Object.keys(result)).toEqual([
        'id',
        'name',
        'email',
        'role',
        'token',
        'refreshToken',
      ]);
    });

    it('should reject when the user is not found', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'ghost@test.id',
        password: 'password1',
      };
      userRepository.getByEmail.mockRejectedValue(
        new NotFoundException('Email tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.login(loginDto)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('should reject when the password does not match', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'salah',
      };
      userRepository.getByEmail.mockResolvedValue(user);
      passwordHash.compare.mockImplementation(() => {
        throw new UnauthorizedException('invalid credentials');
      });

      // Action & Assert
      await expect(usecase.login(loginDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(refreshRepository.add).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('should rotate the refresh token (revoke old, store new)', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token' };
      configService.get.mockReturnValue('secret');
      jwtService.verify.mockReturnValue({ sub: 'user-1', role: 'user' });

      // Action
      const result = await usecase.refresh(refreshDto);

      // Assert
      expect(result).toStrictEqual({ token: 'token', refreshToken: 'token' });
      expect(refreshRepository.verify).toHaveBeenCalledWith('refresh_token');
      expect(jwtService.verify.mock.invocationCallOrder[0]).toBeLessThan(
        refreshRepository.verify.mock.invocationCallOrder[0],
      );
      expect(refreshRepository.delete).toHaveBeenCalledWith('refresh_token');
      expect(refreshRepository.add).toHaveBeenCalledWith(
        'token',
        expect.any(Date),
      );
    });

    it('should reject when the refresh token is not found', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token' };
      jwtService.verify.mockReturnValue({ sub: 'user-1', role: 'user' });
      refreshRepository.verify.mockRejectedValue(
        new UnauthorizedException('Refresh token tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(refreshRepository.delete).not.toHaveBeenCalled();
    });

    it('should reject when the JWT verification fails', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token' };
      refreshRepository.verify.mockResolvedValue(undefined);
      jwtService.verify.mockImplementation(() => {
        throw new Error('jwt expired');
      });

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(refreshRepository.verify).not.toHaveBeenCalled();
      expect(refreshRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate a database failure instead of masking it as 401', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };
      jwtService.verify.mockReturnValue({ sub: 'user-1', role: 'user' });
      mockRefreshRepository.verify.mockRejectedValue(new Error('db down'));

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toThrow('db down');
      await expect(usecase.refresh(refreshDto)).rejects.not.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(mockRefreshRepository.delete).not.toHaveBeenCalled();
    });
  });

  describe('verifyRegister', () => {
    it('should create the user when the OTP matches', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(
          key.startsWith('otp:register:') ? { user, otp: '223323' } : undefined,
        ),
      );
      userRepository.create.mockResolvedValue(user);

      // Action
      const result = await usecase.verifyRegister(verifyRegisterDto);

      // Assert
      expect(result).toBeInstanceOf(VerifyRegisterResponseDto);
      expect(result).toStrictEqual(new VerifyRegisterResponseDto(user));
      expect(userRepository.create).toHaveBeenCalledWith(user);
      expect('password' in result).toBe(false);
      expect(cacheManager.del).toHaveBeenCalledWith(
        'otp:register:maudy@test.id',
      );
    });

    it('should reject with wrong otp', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '222222',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(
          key.startsWith('otp:register:') ? { user, otp: '111111' } : undefined,
        ),
      );

      // Action & Assert
      await expect(
        usecase.verifyRegister(verifyRegisterDto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should reject when the cached OTP has expired (data missing)', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '222222',
      };
      cacheManager.get.mockResolvedValue(undefined);

      // Action & Assert
      await expect(
        usecase.verifyRegister(verifyRegisterDto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should reject with 429 when the email is already locked', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '222222',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(key.startsWith('otp:failed:') ? 5 : undefined),
      );

      // Action
      const error = await captureError(
        usecase.verifyRegister(verifyRegisterDto),
      );

      // Assert
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(429);
    });

    it('should reject with 429 after the fifth wrong attempt', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '222222',
      };
      cacheManager.get.mockImplementation((key: string) => {
        if (key.startsWith('otp:failed:')) return Promise.resolve(4);
        if (key.startsWith('otp:register:'))
          return Promise.resolve({ user, otp: '111111' });
        return Promise.resolve(undefined);
      });

      // Action
      const error = await captureError(
        usecase.verifyRegister(verifyRegisterDto),
      );

      // Assert
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(429);
      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('requestForgotPassword', () => {
    it('should send an OTP for a registered email', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = { email: 'maudy@test.id' };
      userRepository.getByEmail.mockResolvedValue(user);

      // Action
      const result = await usecase.requestForgotPassword(forgetPasswordDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'OTP Sent. Please check email',
      });
      expect(cacheManager.set).toHaveBeenCalledWith(
        'otp:forgot:maudy@test.id',
        expect.objectContaining({ otp: expect.any(String) as string }),
        5 * 60 * 1000,
      );
      expect(client.emit).toHaveBeenCalled();
    });

    it('should answer identically for an unregistered email (anti-enumeration)', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = { email: 'ghost@test.id' };
      userRepository.getByEmail.mockRejectedValue(
        new NotFoundException('Email tidak ditemukan'),
      );

      // Action
      const result = await usecase.requestForgotPassword(forgetPasswordDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'OTP Sent. Please check email',
      });
      const mockCalls = cacheManager.set.mock.calls as [
        string,
        unknown,
        number,
      ][];
      expect(mockCalls.some((p) => p[0].startsWith('otp:forgot:'))).toBe(false);
      expect(client.emit).not.toHaveBeenCalled();
    });

    it('should reject with 429 when the OTP send limit is exceeded', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = { email: 'maudy@test.id' };
      cacheManager.get.mockResolvedValue(5);

      // Action
      const error = await captureError(
        usecase.requestForgotPassword(forgetPasswordDto),
      );

      // Assert
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(429);
      expect(userRepository.getByEmail).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('should update the password when the OTP matches', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(
          key.startsWith('otp:forgot:') ? { otp: '223323' } : undefined,
        ),
      );

      // Action
      const result = await usecase.resetPassword(resetPasswordDto);

      // Assert
      expect(result).toStrictEqual({
        message: 'Password updated successfully',
      });
      expect(passwordHash.hash).toHaveBeenCalledWith('password2');
      expect(userRepository.updatePasswordByEmail).toHaveBeenCalledWith(
        'maudy@test.id',
        'hashed_password',
      );
      expect(cacheManager.del).toHaveBeenCalledWith('otp:forgot:maudy@test.id');
    });

    it('should reject when the OTP has expired (data missing)', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      cacheManager.get.mockResolvedValue(undefined);

      // Action & Assert
      await expect(
        usecase.resetPassword(resetPasswordDto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(userRepository.updatePasswordByEmail).not.toHaveBeenCalled();
    });

    it('should reject when the OTP is wrong', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '222222',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(
          key.startsWith('otp:forgot:') ? { otp: '111111' } : undefined,
        ),
      );

      // Action & Assert
      await expect(
        usecase.resetPassword(resetPasswordDto),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(userRepository.updatePasswordByEmail).not.toHaveBeenCalled();
    });

    it('should reject with 429 when the email is already locked', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '222222',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        Promise.resolve(key.startsWith('otp:failed:') ? 5 : undefined),
      );

      // Action
      const error = await captureError(usecase.resetPassword(resetPasswordDto));

      // Assert
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(429);
    });
  });

  describe('logout', () => {
    it('should delete the stored refresh token', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token' };

      // Action
      const result = await usecase.logout(refreshDto);

      // Assert
      expect(refreshRepository.delete).toHaveBeenCalledWith('refresh_token');
      expect(result).toStrictEqual({ message: 'User logout successfully' });
    });
  });
});
