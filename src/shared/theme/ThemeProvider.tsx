import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { ThemeContext, type ThemeMode } from './themeContext'

const STORAGE_KEY = 'app-theme'
function getInitialMode(): ThemeMode {
  const storedMode = localStorage.getItem(STORAGE_KEY)

  if (storedMode === 'light' || storedMode === 'dark') {
    return storedMode
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setMode] = useState<ThemeMode>(getInitialMode)

  useEffect(() => {
    document.documentElement.dataset.theme = mode
    document.documentElement.style.colorScheme = mode
    localStorage.setItem(STORAGE_KEY, mode)
  }, [mode])

  const toggleMode = useCallback(() => {
    setMode((currentMode) => (currentMode === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo(() => ({ mode, setMode, toggleMode }), [mode, toggleMode])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
