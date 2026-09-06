import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthCheckResponseDto } from 'src/Aplications/dto/system.dto';

@ApiTags('Sistem')
@Controller('')
export class SystemController {
  @SkipThrottle({ short: true, medium: true, long: true })
  @Get('/health')
  @ApiOperation({ summary: 'Mengecek status kesehatan server' })
  @ApiOkResponse({ type: HealthCheckResponseDto })
  checkHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}
