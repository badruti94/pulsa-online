import { Test, TestingModule } from '@nestjs/testing';
import { AuthUseCase } from '../auth.usecase';
import { AbstractUserRepository } from 'src/Domains/repositories/user.repository';
import { PasswordHash } from 'src/Aplications/security/password-hash';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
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
  };
  const mockRefreshRepository = {
    verify: jest.fn(),
    add: jest.fn(),
    delete: jest.fn(),
  };
  const mockPasswordHash = {
    hash: jest.fn(),
    compare: jest.fn(),
  };
  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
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
  let passwordHash: typeof mockPasswordHash;
  let cacheManager: typeof mockCacheManager;
  let client: typeof mockClient;
  let jwtService: typeof mockJwtService;
  let configService: typeof mockConfigService;

  beforeEach(async () => {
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
    passwordHash = module.get(PasswordHash);
    cacheManager = module.get(CACHE_MANAGER);
    client = module.get('OTP_SERVICE');
    jwtService = module.get(JwtService);
    configService = module.get(ConfigService);
  });

  describe('register', () => {
    it('should register user', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      const user = new User();
      Object.assign(user, registerDto);

      userRepository.verifyUserByEmail.mockResolvedValue({});
      passwordHash.hash.mockResolvedValue('hash_password');
      cacheManager.set.mockResolvedValue({});
      client.emit.mockResolvedValue({});

      // Action
      const result = await usecase.register(registerDto);

      // Assert
      expect(result).toStrictEqual({ message: 'OTP Sent. Please check email' });
    });
  });

  describe('login', () => {
    it('should return login information', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };

      const payloadUser: object = {
        id: 1,
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
        role: 'user',
      };
      const user = new User();
      Object.assign(user, payloadUser);

      const loginReponseDto = new LoginResponseDto({
        ...user,
        token: 'token',
        refreshToken: 'token',
      });

      userRepository.getByEmail.mockResolvedValue(user);
      jwtService.sign.mockReturnValue('token');

      // Action
      const result = await usecase.login(loginDto);

      // Assert
      expect(result).toStrictEqual(loginReponseDto);
    });
  });
  describe('refresh', () => {
    it('should return new token', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };

      configService.get.mockReturnValue('secret');
      jwtService.verify.mockReturnValue({ sub: 1, role: 'user' });
      jwtService.sign.mockReturnValue('token');

      // Action
      const result = await usecase.refresh(refreshDto);

      // Assert
      expect(result).toStrictEqual({ token: 'token' });
    });
  });
  describe('verifyRegister', () => {
    it('should return new user', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };

      const payloadUser: object = {
        id: 1,
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
        role: 'user',
      };
      const user = new User();
      Object.assign(user, payloadUser);

      const verifyRegisterResponseDto = new VerifyRegisterResponseDto(user);

      cacheManager.get.mockResolvedValue({ user, otp: '223323' });
      cacheManager.del.mockResolvedValue({});
      userRepository.create.mockResolvedValue(user);

      // Action
      const result = await usecase.verifyRegister(verifyRegisterDto);

      // Assert
      expect(result).toStrictEqual(verifyRegisterResponseDto);
    });
  });
});
