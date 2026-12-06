import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from '@/components/ui/Button'

describe('Button', () => {
  it('calls onClick when pressed', async () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Run</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Run' }))

    expect(handleClick).toHaveBeenCalledOnce()
  })

  it('is disabled and shows a spinner while loading', () => {
    render(<Button isLoading>Save</Button>)

    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled()
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
