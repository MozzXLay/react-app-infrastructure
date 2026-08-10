import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, it } from 'vitest'
import { ApiError, clearAccessToken, request, setAccessToken, type ApiResponse } from './httpClient'

function createAdapter<TData>(
  data: ApiResponse<TData>,
  inspect?: (config: InternalAxiosRequestConfig) => void,
): AxiosAdapter {
  return async (config) => {
    inspect?.(config)

    return {
      data,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
}

afterEach(() => {
  clearAccessToken()
  document.cookie = 'coal_dispatch_csrf=; Max-Age=0; Path=/'
})

describe('httpClient', () => {
  it('unwraps data from a successful response', async () => {
    const data = { userId: 1, username: 'admin' }

    await expect(
      request<typeof data>({
        url: '/auth/me',
        adapter: createAdapter({
          code: '0000',
          message: '成功',
          data,
          traceId: 'request-001',
        }),
      }),
    ).resolves.toEqual(data)
  })

  it('adds the in-memory access token and request id', async () => {
    setAccessToken('access-token')

    await request({
      url: '/auth/me',
      adapter: createAdapter(
        {
          code: '0000',
          message: '成功',
          data: null,
          traceId: 'request-002',
        },
        (config) => {
          expect(config.headers.get('Authorization')).toBe('Bearer access-token')
          expect(config.headers.get('X-Request-Id')).toMatch(/^[\w.-]{1,64}$/)
        },
      ),
    })
  })

  it('adds the csrf header to refresh requests', async () => {
    document.cookie = 'coal_dispatch_csrf=csrf-token; Path=/'

    await request({
      method: 'post',
      url: '/auth/refresh',
      adapter: createAdapter(
        {
          code: '0000',
          message: '成功',
          data: null,
          traceId: 'request-003',
        },
        (config) => {
          expect(config.withCredentials).toBe(true)
          expect(config.headers.get('X-CSRF-Token')).toBe('csrf-token')
        },
      ),
    })
  })

  it('exposes the HTTP status, business code and trace id on errors', async () => {
    const adapter: AxiosAdapter = async (config) => {
      const response = {
        data: {
          code: 'AUTH_UNAUTHENTICATED',
          message: '请先登录',
          data: null,
          traceId: 'request-004',
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      }

      throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, response)
    }

    const error = await request({ url: '/auth/me', adapter }).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 401,
      code: 'AUTH_UNAUTHENTICATED',
      traceId: 'request-004',
      message: '请先登录',
    })
  })

  it('rejects a non-success business code even when HTTP succeeds', async () => {
    const error = await request({
      url: '/identity-access/roles',
      adapter: createAdapter({
        code: 'AUTH_FORBIDDEN',
        message: '无权访问',
        data: null,
        traceId: 'request-005',
      }),
    }).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 200,
      code: 'AUTH_FORBIDDEN',
      traceId: 'request-005',
    })
  })

  it('rejects responses that do not use the unified envelope', async () => {
    const adapter: AxiosAdapter = async (config) => ({
      data: { userId: 1 },
      status: 200,
      statusText: 'OK',
      headers: { 'x-request-id': 'request-006' },
      config,
    })

    const error = await request({ url: '/auth/me', adapter }).catch((reason: unknown) => reason)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 200,
      code: 'CLIENT_INVALID_RESPONSE',
      traceId: 'request-006',
    })
  })
})
