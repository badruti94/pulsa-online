import { HealthCheckResponseDto } from '../system.dto';

describe('System DTO', () => {
  describe('HealthCheckResponseDto', () => {
    it('should create HealthCheckResponseDto object correctly', () => {
      // Arrange & Action
      const dto = new HealthCheckResponseDto();
      dto.status = 'ok';
      dto.timestampt = '2026-08-29T20:39:31.757Z';
      dto.uptime = 29.008932554;

      // Assert
      expect(dto.status).toEqual('ok');
      expect(dto.timestampt).toEqual('2026-08-29T20:39:31.757Z');
      expect(dto.uptime).toEqual(29.008932554);
      expect(Object.keys(dto)).toEqual(['status', 'timestampt', 'uptime']);
    });

    it('should declare the status field name literally as "timestampt"', () => {
      // Arrange & Action
      const dto = new HealthCheckResponseDto();
      dto.status = 'ok';
      dto.timestampt = '2026-08-29T20:39:31.757Z';
      dto.uptime = 1;

      // Assert
      expect('timestampt' in dto).toBe(true);
      expect('timestamp' in dto).toBe(false);
    });
  });
});
