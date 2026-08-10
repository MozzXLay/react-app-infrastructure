import axios, {
  AxiosHeaders,
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { env } from '@/shared/config'

const SUCCESS_CODE = '0000'
const CSRF_COOKIE_NAME = 'coal_dispatch_csrf'
const REFRESH_PATH_PATTERN = /\/auth\/refresh(?:\?|$)/

let accessToken: string | null = null

export type ApiResponse<TData> = {
  code: string
  message: string
  data: TData
  traceId: string
}

type ApiErrorOptions = {
  status?: number
  code: string
  traceId?: string
  cause?: unknown
}

export class ApiError extends Error {
  public readonly status?: number
  public readonly code: string
  public readonly traceId?: string

  public constructor(message: string, options: ApiErrorOptions) {
    super(message, { cause: options.cause })
    this.name = 'ApiError'
    this.status = options.status
    this.code = options.code
    this.traceId = options.traceId
  }
}

export function setAccessToken(token: string) {
  accessToken = token
}

export function clearAccessToken() {
  accessToken = null
}

function createRequestId() {
  return crypto.randomUUID()
}

function getCookie(name: string) {
  const encodedName = encodeURIComponent(name)
  const cookie = document.cookie.split('; ').find((item) => item.startsWith(encodedName + '='))

  if (!cookie) {
    return undefined
  }

  return decodeURIComponent(cookie.slice(encodedName.length + 1))
}

function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  if (!value || typeof value !== 'object') {
    return false
  }

  const response = value as Record<string, unknown>
  return (
    typeof response.code === 'string' &&
    typeof response.message === 'string' &&
    'data' in response &&
    typeof response.traceId === 'string'
  )
}

function getResponseRequestId(response: AxiosResponse | undefined) {
  const requestId = response?.headers['x-request-id']
  return typeof requestId === 'string' ? requestId : undefined
}

function createResponseError(response: AxiosResponse<unknown>) {
  const payload = response.data

  if (isApiResponse(payload)) {
    return new ApiError(payload.message, {
      status: response.status,
      code: payload.code,
      traceId: payload.traceId,
    })
  }

  return new ApiError('服务端响应格式不符合约定（HTTP ' + response.status + '）', {
    status: response.status,
    code: 'CLIENT_INVALID_RESPONSE',
    traceId: getResponseRequestId(response),
  })
}

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
})

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.headers = AxiosHeaders.from(config.headers)

  if (!config.headers.has('X-Request-Id')) {
    config.headers.set('X-Request-Id', createRequestId())
  }

  if (accessToken && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', 'Bearer ' + accessToken)
  }

  if (config.url && REFRESH_PATH_PATTERN.test(config.url)) {
    const csrfToken = getCookie(CSRF_COOKIE_NAME)

    if (csrfToken && !config.headers.has('X-CSRF-Token')) {
      config.headers.set('X-CSRF-Token', csrfToken)
    }
  }

  return config
})

httpClient.interceptors.response.use(
  (response: AxiosResponse<unknown>) => {
    if (!isApiResponse(response.data) || response.data.code !== SUCCESS_CODE) {
      return Promise.reject(createResponseError(response))
    }

    return response
  },
  (error: AxiosError<unknown>) => {
    if (error.response) {
      return Promise.reject(createResponseError(error.response))
    }

    return Promise.reject(
      new ApiError('网络连接失败，请稍后重试', {
        code: 'CLIENT_NETWORK_ERROR',
        cause: error,
      }),
    )
  },
)

export async function request<TData>(config: AxiosRequestConfig): Promise<TData> {
  const response = await httpClient.request<ApiResponse<TData>>(config)
  return response.data.data
}
