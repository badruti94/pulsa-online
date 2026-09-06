import { ApiProperty } from '@nestjs/swagger';

export class HealthCheckResponseDto {
  @ApiProperty({ example: 'ok' })
  status: string;

  @ApiProperty({ example: '2026-08-29T20:39:31.757Z' })
  timestampt: string;

  @ApiProperty({ example: 29.008932554 })
  uptime: number;
}
