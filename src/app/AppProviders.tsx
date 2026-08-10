import type { PropsWithChildren } from 'react'
import { App as AntApp, ConfigProvider, theme as antTheme } from 'antd'
import { ThemeProvider, useTheme } from '@/shared/theme'

function DesignSystemProvider({ children }: PropsWithChildren) {
  const { mode } = useTheme()

  return (
    <ConfigProvider
      theme={{
        algorithm: mode === 'dark' ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
      }}
    >
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  )
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <DesignSystemProvider>{children}</DesignSystemProvider>
    </ThemeProvider>
  )
}
