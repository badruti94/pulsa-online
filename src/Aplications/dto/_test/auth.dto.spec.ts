import {
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RefreshResponseDto,
  RegisterDto,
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
  });

  describe('LoginResponseDto', () => {
    it('should create LoginResponseDto object correctly', () => {
      // Arrange
      const payload: LoginResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refresh_token.aiu',
      };

      // Action
      const loginResponseDto = new LoginResponseDto(payload);

      // Assert
      expect(loginResponseDto.name).toEqual(payload.name);
      expect(loginResponseDto.email).toEqual(payload.email);
      expect(loginResponseDto.role).toEqual(payload.role);
      expect(loginResponseDto.token).toEqual(payload.token);
      expect(loginResponseDto.refreshToken).toEqual(payload.refreshToken);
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
    });
  });

  describe('VerifyRegisterDto', () => {
    it('should VerifyRegisterDto object correctly', () => {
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
    });
  });

  describe('VerifyRegisterResponseDto', () => {
    it('should VerifyRegisterResponseDto object correctly', () => {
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
  });

  describe('RefreshResponseDto', () => {
    it('should RefreshResponseDto object correctly', () => {
      // Arrange
      const payload: object = {
        token: 'token.aiu',
      };

      // Action
      const refreshResponseDto = new RefreshResponseDto();
      Object.assign(refreshResponseDto, payload);

      // Assert
      expect(refreshResponseDto.token).toEqual('token.aiu');
    });
  });
});
