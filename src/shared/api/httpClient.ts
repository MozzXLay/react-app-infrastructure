import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { env } from '@/shared/config'

const ACCESS_TOKEN_KEY = 'access-token'

export type ApiErrorPayload = {
  code?: string
  message?: string
}

export class ApiError extends Error {
  public readonly status?: number
  public readonly code?: string

  public constructor(message: string, options?: { status?: number; code?: string }) {
    super(message)
    this.name = 'ApiError'
    this.status = options?.status
    this.code = options?.code
  }
}

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
  },
})

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY)

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status
    const payload = error.response?.data
    const message =
      payload?.message ?? (status ? `请求失败（HTTP ${status}）` : '网络连接失败，请稍后重试')

    return Promise.reject(
      new ApiError(message, {
        status,
        code: payload?.code,
      }),
    )
  },
)

export async function request<TData>(config: AxiosRequestConfig) {
  const response = await httpClient.request<TData>(config)
  return response.data
}
