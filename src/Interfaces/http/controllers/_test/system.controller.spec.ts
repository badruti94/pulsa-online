import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { SystemController } from '../system.controller';

type Handler = (...args: never[]) => unknown;
const proto = SystemController.prototype as unknown as Record<string, Handler>;
const reflector = new Reflector();

describe('SystemController', () => {
  let controller: SystemController;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SystemController],
    }).compile();

    controller = module.get<SystemController>(SystemController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /health', () => {
    it('should return a healthy status payload', () => {
      // Arrange & Action
      const result = controller.checkHealth();

      // Assert
      expect(result.status).toEqual('ok');
      expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(typeof result.uptime).toBe('number');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should expose the response using the "timestamp" field name', () => {
      // Arrange & Action
      const result = controller.checkHealth();

      // Assert
      expect(Object.keys(result)).toEqual(['status', 'timestamp', 'uptime']);
    });
  });

  describe('route metadata', () => {
    it('should skip all throttler buckets for the health check', () => {
      // Assert
      expect(
        reflector.get<boolean>('THROTTLER:SKIPshort', proto.checkHealth),
      ).toBe(true);
      expect(
        reflector.get<boolean>('THROTTLER:SKIPmedium', proto.checkHealth),
      ).toBe(true);
      expect(
        reflector.get<boolean>('THROTTLER:SKIPlong', proto.checkHealth),
      ).toBe(true);
    });
  });
});
