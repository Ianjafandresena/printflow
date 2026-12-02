import { restoreApiRequestPath } from './request-path.js';

describe('restoreApiRequestPath', () => {
  it('restores nested API paths and preserves the original query string', () => {
    const request = {
      url: '/api/index?__vercel_path=auth%2Fregister&source=signup',
    };

    restoreApiRequestPath(request);

    expect(request.url).toBe('/api/auth/register?source=signup');
  });

  it('leaves requests without a rewritten path unchanged', () => {
    const request = { url: '/api/index?source=signup' };

    restoreApiRequestPath(request);

    expect(request.url).toBe('/api/index?source=signup');
  });
});
