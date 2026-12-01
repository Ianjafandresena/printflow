import { ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { RateLimitGuard } from './rate-limit.guard.js';

describe('RateLimitGuard', () => {
  const reflector = { getAllAndOverride: vi.fn() };

  function createContext(ip: string, handler: () => void = () => {}) {
    const response = { setHeader: vi.fn() };
    const request = { ip, socket: { remoteAddress: ip } };
    const context = {
      getHandler: () => handler,
      getClass: () => class TestController {},
      switchToHttp: () => ({
        getRequest: () => request,
        getResponse: () => response,
      }),
    } as unknown as ExecutionContext;

    return { context, response };
  }

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('rejects requests over the configured limit and reports the retry delay', () => {
    reflector.getAllAndOverride.mockReturnValue({ limit: 1, ttl: 60_000 });
    const guard = new RateLimitGuard(reflector as never);
    const { context, response } = createContext('192.0.2.1');

    expect(guard.canActivate(context)).toBe(true);

    try {
      guard.canActivate(context);
      throw new Error('Expected the rate limit to reject the request.');
    } catch (error) {
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    expect(response.setHeader).toHaveBeenCalledWith('Retry-After', 60);
  });

  it('keeps rate-limit buckets separate for different routes', () => {
    reflector.getAllAndOverride.mockReturnValue({ limit: 1, ttl: 60_000 });
    const guard = new RateLimitGuard(reflector as never);
    function firstRouteHandler() {}
    function secondRouteHandler() {}
    const firstRoute = createContext('192.0.2.1', firstRouteHandler);
    const secondRoute = createContext('192.0.2.1', secondRouteHandler);

    expect(guard.canActivate(firstRoute.context)).toBe(true);
    expect(guard.canActivate(secondRoute.context)).toBe(true);
  });

  it('starts a new window after the previous window expires', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    reflector.getAllAndOverride.mockReturnValue({ limit: 1, ttl: 1_000 });
    const guard = new RateLimitGuard(reflector as never);
    const { context } = createContext('192.0.2.1');

    expect(guard.canActivate(context)).toBe(true);
    vi.advanceTimersByTime(1_001);
    expect(guard.canActivate(context)).toBe(true);

    vi.useRealTimers();
  });
});
