import { createHashRouter } from 'react-router-dom'
import { AppLayout } from '@/components/AppLayout'

export const router = createHashRouter([
  {
    path: '/',
    Component: AppLayout,
    children: [
      {
        index: true,
        lazy: async () => {
          const { HomePage } = await import('@/pages/HomePage')
          return { Component: HomePage }
        },
      },
      {
        path: '*',
        lazy: async () => {
          const { NotFoundPage } = await import('@/pages/NotFoundPage')
          return { Component: NotFoundPage }
        },
      },
    ],
  },
])
