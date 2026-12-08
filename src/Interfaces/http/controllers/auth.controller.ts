import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  ForgetPasswordDto,
  HttpOkLoginResponseDto,
  HttpOkRefreshResponseDto,
  HttpOkVerifyRegisterResponseDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from 'src/Aplications/dto/auth.dto';
import { AuthUseCase } from 'src/Aplications/use_case/auth.usecase';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import {
  forgetPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyRegisterSchema,
} from 'src/Interfaces/validations/auth.validation';

@Controller('auth')
export class AuthController {
  constructor(private readonly authUseCase: AuthUseCase) {}

  @Throttle({ long: { limit: 10, ttl: 600000 } })
  @Post('register')
  @ApiOperation({ summary: 'Melakukan registrasi pengguna baru' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'OTP Sent. Please check email' },
        data: { type: 'object', example: null },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(registerSchema))
  @HttpCode(HttpStatus.OK)
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authUseCase.register(registerDto);
    const okResponse: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };

    return okResponse;
  }

  @Throttle({ long: { limit: 20, ttl: 600000 } })
  @Post('register/verify')
  @ApiOperation({ summary: 'Verifikasi register' })
  @ApiCreatedResponse({
    description: 'Pengguna berhasil dibuat',
    type: HttpOkVerifyRegisterResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(verifyRegisterSchema))
  async verifyRegister(@Body() verifyRegister: VerifyRegisterDto) {
    const data = await this.authUseCase.verifyRegister(verifyRegister);
    const okResponse: HttpOkDto<VerifyRegisterResponseDto> = {
      message: 'User berhasil registrasi',
      data,
    };

    return okResponse;
  }

  @Throttle({ long: { limit: 20, ttl: 600000 } })
  @Post('login')
  @ApiOperation({ summary: 'Login Pengguna' })
  @ApiOkResponse({
    description: 'Pengguna berhasil login',
    type: HttpOkLoginResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(loginSchema))
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const data = await this.authUseCase.login(loginDto);
    const okResponse: HttpOkDto<LoginResponseDto> = {
      message: 'User berhasil login',
      data,
    };

    return okResponse;
  }

  @Throttle({ long: { limit: 20, ttl: 600000 } })
  @Post('refresh')
  @ApiOperation({ summary: 'Mendapatkan Token Akses' })
  @ApiOkResponse({
    description: 'Token baru telah berhasil dibuat',
    type: HttpOkRefreshResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(refreshSchema))
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshDto: RefreshDto) {
    const data = await this.authUseCase.refresh(refreshDto);
    const okResponse: HttpOkDto<{ token: string; refreshToken: string }> = {
      message: 'Token baru berhasil dibuat',
      data: { token: data.token, refreshToken: data.refreshToken },
    };

    return okResponse;
  }

  @Throttle({ long: { limit: 5, ttl: 600000 } })
  @Post('forget-password')
  @ApiOperation({
    summary: 'Melakukan permintaan reset password karena lupa password',
  })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'OTP Sent. Please check email' },
        data: { type: 'object', example: null },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(forgetPasswordSchema))
  @HttpCode(HttpStatus.OK)
  async forgetPassword(@Body() forgotPasswordDto: ForgetPasswordDto) {
    const result =
      await this.authUseCase.requestForgotPassword(forgotPasswordDto);
    const okResponse: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };

    return okResponse;
  }

  @Throttle({ long: { limit: 10, ttl: 600000 } })
  @Post('reset-password')
  @ApiOperation({ summary: 'Melakukan reset password' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Password updated successfully' },
        data: { type: 'object', example: null },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(resetPasswordSchema))
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() resetPassword: ResetPasswordDto) {
    const result = await this.authUseCase.resetPassword(resetPassword);
    const okResponse: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };

    return okResponse;
  }

  @Post('logout')
  @ApiOperation({ summary: 'Melakukan logout' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User logout successfully' },
        data: { type: 'object', example: null },
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @UsePipes(new ZodValidationPipe(refreshSchema))
  @HttpCode(HttpStatus.OK)
  async logout(@Body() refreshDto: RefreshDto) {
    const result = await this.authUseCase.logout(refreshDto);
    const okResponse: HttpOkDto<null> = {
      message: result.message,
      data: null,
    };

    return okResponse;
  }
}
