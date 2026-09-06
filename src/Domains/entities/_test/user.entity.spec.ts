import { User } from '../user.entity';

describe('User', () => {
  it('should create User object correctly', () => {
    // Arrange
    const payload: object = {
      id: 1,
      name: 'Maudy Sukaiga',
      email: 'maudy@test.id',
      password: 'password1',
      role: 'user',
    };

    // Action
    const user = new User();
    Object.assign(user, payload);

    // Assert
    expect(user.id).toEqual(1);
    expect(user.name).toEqual('Maudy Sukaiga');
    expect(user.email).toEqual('maudy@test.id');
    expect(user.password).toEqual('password1');
    expect(user.role).toEqual('user');
  });
});
