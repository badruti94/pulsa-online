export abstract class AbstractRefreshRepository {
  abstract verify(refreshToken: string): Promise<void>;
  abstract add(refreshToken: string): Promise<void>;
  abstract delete(refreshToken: string): Promise<void>;
}
