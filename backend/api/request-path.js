export function restoreApiRequestPath(request) {
  const requestUrl = new URL(request.url, 'http://localhost');
  const routePath = requestUrl.searchParams.get('__vercel_path');

  if (!routePath) {
    return;
  }

  requestUrl.searchParams.delete('__vercel_path');
  request.url = `/api/${routePath}${requestUrl.search}`;
}
