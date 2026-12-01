import { getRequestURL, getRouterParam, proxyRequest } from 'h3'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const apiOrigin = config.apiOrigin.replace(/\/+$/, '')
  const path = getRouterParam(event, 'path')

  if (!path) {
    throw createError({
      statusCode: 404,
      statusMessage: 'API route not found',
    })
  }

  const requestUrl = getRequestURL(event)
  return proxyRequest(event, `${apiOrigin}/api/${path}${requestUrl.search}`)
})
