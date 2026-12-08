import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../roles.guard';
import { Roles } from 'src/Commons/decorators/roles.decorator';

describe('RolesGuard', () => {
  const mockReflector = {
    get: jest.fn(),
  };

  const handler = (): void => undefined;

  const makeContext = (user?: { id: string; role: string }): ExecutionContext =>
    ({
      getHandler: () => handler,
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as unknown as ExecutionContext;

  let guard: RolesGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    guard = new RolesGuard(mockReflector as unknown as Reflector);
  });

  it('should allow access when no roles are required', () => {
    // Arrange
    mockReflector.get.mockReturnValue(undefined);

    // Action
    const result = guard.canActivate(makeContext(undefined));

    // Assert
    expect(result).toBe(true);
    expect(mockReflector.get).toHaveBeenCalledWith(Roles, handler);
  });

  it('should allow access when the user has an allowed role', () => {
    // Arrange
    mockReflector.get.mockReturnValue(['admin']);

    // Action
    const result = guard.canActivate(
      makeContext({ id: 'user-1', role: 'admin' }),
    );

    // Assert
    expect(result).toBe(true);
  });

  it('should throw UnauthorizedException when there is no user', () => {
    // Arrange
    mockReflector.get.mockReturnValue(['admin']);

    // Action & Assert
    expect(() => {
      void guard.canActivate(makeContext(undefined));
    }).toThrow(UnauthorizedException);
  });

  it('should throw ForbiddenException when the role is not allowed', () => {
    // Arrange
    mockReflector.get.mockReturnValue(['admin']);

    // Action & Assert
    expect(() => {
      void guard.canActivate(makeContext({ id: 'user-1', role: 'user' }));
    }).toThrow(ForbiddenException);
  });
});
