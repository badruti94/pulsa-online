import {
  ForgetPasswordDto,
  HttpOkLoginResponseDto,
  HttpOkRefreshResponseDto,
  HttpOkVerifyRegisterResponseDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RefreshResponseDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from '../auth.dto';

describe('Auth DTO', () => {
  describe('RegisterDto', () => {
    it('should create RegisterDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };

      // Action
      const registerDto = new RegisterDto();
      Object.assign(registerDto, payload);

      // Assert
      expect(registerDto.name).toEqual('Maudy Sukaiga');
      expect(registerDto.email).toEqual('maudy@test.id');
      expect(registerDto.password).toEqual('password1');
    });

    it('should expose its declared fields as own properties', () => {
      // Arrange & Action
      const registerDto = new RegisterDto();

      // Assert
      expect(Object.keys(registerDto)).toEqual(['name', 'email', 'password']);
      expect(registerDto.name).toBeUndefined();
    });
  });

  describe('LoginDto', () => {
    it('should create LoginDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        password: 'password1',
      };

      // Action
      const loginDto = new LoginDto();
      Object.assign(loginDto, payload);

      // Assert
      expect(loginDto.email).toEqual('maudy@test.id');
      expect(loginDto.password).toEqual('password1');
    });

    it('should expose only email and password as own properties', () => {
      // Arrange & Action
      const loginDto = new LoginDto();

      // Assert
      expect(Object.keys(loginDto)).toEqual(['email', 'password']);
    });
  });

  describe('LoginResponseDto', () => {
    it('should create LoginResponseDto object correctly', () => {
      // Arrange
      const payload: LoginResponseDto = {
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refresh_token.aiu',
      };

      // Action
      const loginResponseDto = new LoginResponseDto(payload);

      // Assert
      expect(loginResponseDto.id).toEqual(payload.id);
      expect(loginResponseDto.name).toEqual(payload.name);
      expect(loginResponseDto.email).toEqual(payload.email);
      expect(loginResponseDto.role).toEqual(payload.role);
      expect(loginResponseDto.token).toEqual(payload.token);
      expect(loginResponseDto.refreshToken).toEqual(payload.refreshToken);
    });

    it('should not leak unknown fields such as password', () => {
      // Arrange
      const payload = {
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refresh_token.aiu',
        password: 'password1',
      } as LoginResponseDto;

      // Action
      const loginResponseDto = new LoginResponseDto(payload);

      // Assert
      expect(Object.keys(loginResponseDto)).toEqual([
        'id',
        'name',
        'email',
        'role',
        'token',
        'refreshToken',
      ]);
      expect('password' in loginResponseDto).toBe(false);
    });
  });

  describe('RefreshDto', () => {
    it('should create RefreshDto object correctly', () => {
      // Arrange
      const payload: object = {
        refreshToken: 'refreshToken.aiu',
      };

      // Action
      const refreshDto = new RefreshDto();
      Object.assign(refreshDto, payload);

      // Assert
      expect(refreshDto.refreshToken).toEqual('refreshToken.aiu');
      expect(Object.keys(refreshDto)).toEqual(['refreshToken']);
    });
  });

  describe('VerifyRegisterDto', () => {
    it('should create VerifyRegisterDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        otp: '231888',
      };

      // Action
      const verifyRegisterDto = new VerifyRegisterDto();
      Object.assign(verifyRegisterDto, payload);

      // Assert
      expect(verifyRegisterDto.email).toEqual('maudy@test.id');
      expect(verifyRegisterDto.otp).toEqual('231888');
      expect(Object.keys(verifyRegisterDto)).toEqual(['email', 'otp']);
    });
  });

  describe('ForgetPasswordDto', () => {
    it('should create ForgetPasswordDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
      };

      // Action
      const forgetPasswordDto = new ForgetPasswordDto();
      Object.assign(forgetPasswordDto, payload);

      // Assert
      expect(forgetPasswordDto.email).toEqual('maudy@test.id');
      expect(Object.keys(forgetPasswordDto)).toEqual(['email']);
    });
  });

  describe('ResetPasswordDto', () => {
    it('should create ResetPasswordDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        otp: '231888',
        new_password: 'password2',
      };

      // Action
      const resetPasswordDto = new ResetPasswordDto();
      Object.assign(resetPasswordDto, payload);

      // Assert
      expect(resetPasswordDto.email).toEqual('maudy@test.id');
      expect(resetPasswordDto.otp).toEqual('231888');
      expect(resetPasswordDto.new_password).toEqual('password2');
      expect(Object.keys(resetPasswordDto)).toEqual([
        'email',
        'otp',
        'new_password',
      ]);
    });
  });

  describe('VerifyRegisterResponseDto', () => {
    it('should create VerifyRegisterResponseDto object correctly', () => {
      // Arrange
      const payload: VerifyRegisterResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      };

      // Action
      const verifyRegisterResponseDto = new VerifyRegisterResponseDto(payload);

      // Assert
      expect(verifyRegisterResponseDto.name).toEqual(payload.name);
      expect(verifyRegisterResponseDto.email).toEqual(payload.email);
      expect(verifyRegisterResponseDto.role).toEqual(payload.role);
    });

    it('should not expose password or id on the response', () => {
      // Arrange
      const payload = {
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        password: 'password1',
      } as VerifyRegisterResponseDto;

      // Action
      const verifyRegisterResponseDto = new VerifyRegisterResponseDto(payload);

      // Assert
      expect(Object.keys(verifyRegisterResponseDto)).toEqual([
        'name',
        'email',
        'role',
      ]);
      expect('password' in verifyRegisterResponseDto).toBe(false);
      expect('id' in verifyRegisterResponseDto).toBe(false);
    });
  });

  describe('RefreshResponseDto', () => {
    it('should create RefreshResponseDto object correctly', () => {
      // Arrange
      const payload: object = {
        token: 'token.aiu',
        refreshToken: 'refresh-token',
      };

      // Action
      const refreshResponseDto = new RefreshResponseDto();
      Object.assign(refreshResponseDto, payload);

      // Assert
      expect(refreshResponseDto.token).toEqual('token.aiu');
      expect(refreshResponseDto.refreshToken).toEqual('refresh-token');
      expect(Object.keys(refreshResponseDto)).toEqual([
        'token',
        'refreshToken',
      ]);
    });
  });

  describe('HttpOk wrapper DTOs', () => {
    it('should create HttpOkVerifyRegisterResponseDto object correctly', () => {
      // Arrange
      const data = new VerifyRegisterResponseDto({
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      });

      // Action
      const dto = new HttpOkVerifyRegisterResponseDto();
      dto.message = 'User berhasil registrasi';
      dto.data = data;

      // Assert
      expect(dto.message).toEqual('User berhasil registrasi');
      expect(dto.data).toBe(data);
      expect(Object.keys(dto)).toEqual(['message', 'data']);
    });

    it('should create HttpOkLoginResponseDto object correctly', () => {
      // Arrange
      const data = new LoginResponseDto({
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refresh_token.aiu',
      });

      // Action
      const dto = new HttpOkLoginResponseDto();
      dto.message = 'User berhasil login';
      dto.data = data;

      // Assert
      expect(dto.message).toEqual('User berhasil login');
      expect(dto.data).toBe(data);
    });

    it('should create HttpOkRefreshResponseDto object correctly', () => {
      // Arrange
      const data = new RefreshResponseDto();
      data.token = 'token.aiu';
      data.refreshToken = 'refresh-token';

      // Action
      const dto = new HttpOkRefreshResponseDto();
      dto.message = 'Token baru berhasil dibuat';
      dto.data = data;

      // Assert
      expect(dto.message).toEqual('Token baru berhasil dibuat');
      expect(dto.data).toBe(data);
    });
  });
});
