import { Refresh } from '../refresh.entity';

describe('Refresh', () => {
  it('should create Refresh object correctly', () => {
    // Arrange
    const payload: object = {
      refresh_token: 'refresh_token',
    };

    // Action
    const refresh = new Refresh();
    Object.assign(refresh, payload);

    // Assert
    expect(refresh.refresh_token).toEqual('refresh_token');
  });

  it('should declare refresh_token as its own property (useDefineForClassFields)', () => {
    // Arrange & Action
    const refresh = new Refresh();

    // Assert
    expect(Object.keys(refresh)).toEqual(['refresh_token']);
    expect(refresh.refresh_token).toBeUndefined();
  });
});
