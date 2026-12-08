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

  it('should declare every field as its own property (useDefineForClassFields)', () => {
    // Arrange & Action
    const user = new User();

    // Assert
    expect(Object.keys(user)).toEqual([
      'id',
      'name',
      'email',
      'password',
      'role',
    ]);
    expect(user.id).toBeUndefined();
    expect(user.name).toBeUndefined();
    expect(user.email).toBeUndefined();
    expect(user.password).toBeUndefined();
    expect(user.role).toBeUndefined();
  });

  it('should accept an id assigned through Object.assign (id is filled by the database)', () => {
    // Arrange
    const user = new User();

    // Action
    Object.assign(user, { id: '4600c6bd-94e1-4387-a741-d3bafb33d721' });

    // Assert
    expect(user.id).toEqual('4600c6bd-94e1-4387-a741-d3bafb33d721');
  });

  it('should accept a changed role', () => {
    // Arrange
    const user = new User();
    Object.assign(user, { role: 'user' });

    // Action
    user.role = 'admin';

    // Assert
    expect(user.role).toEqual('admin');
  });
});
