import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HomePage } from '.'

describe('HomePage', () => {
  it('renders the infrastructure overview', () => {
    render(<HomePage />)

    expect(
      screen.getByRole('heading', {
        name: '一套精简、现代、可扩展的 React 应用基础设施',
      }),
    ).toBeInTheDocument()
  })
})
