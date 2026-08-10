type AppEnv = {
  apiBaseUrl: string
  isDevelopment: boolean
  mode: string
}

function normalizeBaseUrl(value: string | undefined) {
  const baseUrl = value?.trim() || '/api'
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
}

export const env: AppEnv = Object.freeze({
  apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL),
  isDevelopment: import.meta.env.DEV,
  mode: import.meta.env.MODE,
})
