// __tests__/components/LoginForm.test.tsx
// Component Testing - Black-box Testing (Equivalence Partitioning)

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from '@/app/login/page'

// Mock Next.js
const mockPush = jest.fn()
const mockRefresh = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  useSearchParams: () => new URLSearchParams(),
}))

// Mock Supabase
const mockSignIn = jest.fn()

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mockSignIn,
    },
  }),
}))

describe('LoginForm - Black-box Testing (Equivalence Partitioning)', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // Test Case 1: Зөв email + зөв нууц үг → login success
  test('TC3: Valid email + valid password → login success', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({
      data: { user: { id: 'user-id', email_confirmed_at: new Date().toISOString() } },
      error: null,
    })

    render(<LoginPage />)

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/нууц үг/i), 'password123')
    await user.click(screen.getByRole('button', { name: /нэвтрэх/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
      expect(mockPush).toHaveBeenCalledWith('/diary')
    })
  })

  // Test Case 2: Зөв email + буруу нууц үг → error
  test('TC3: Valid email + invalid password → error', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({
      data: { user: null },
      error: { message: 'Invalid login credentials' },
    })

    render(<LoginPage />)

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/нууц үг/i), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: /нэвтрэх/i }))

    await waitFor(() => {
      expect(screen.getByText(/email эсвэл нууц үг буруу байна/i)).toBeInTheDocument()
    })
  })

  // Test Case 3: Буруу format-той email → validation error
  test('Invalid email format → validation error', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    await user.type(screen.getByLabelText(/email/i), 'invalid-email')
    await user.type(screen.getByLabelText(/нууц үг/i), 'password123')
    
    const submitButton = screen.getByRole('button', { name: /нэвтрэх/i })
    await user.click(submitButton)

    // HTML5 validation will prevent submission
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  // Test Case 4: Хоосон талбарууд → required error
  test('Empty fields → required validation', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    const submitButton = screen.getByRole('button', { name: /нэвтрэх/i })
    await user.click(submitButton)

    // HTML5 required validation
    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/нууц үг/i)
    
    expect(emailInput).toBeInvalid()
    expect(passwordInput).toBeInvalid()
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  // Test Case 5: Email trim хийх (хоосон зай арилгах)
  test('Email trimming works correctly', async () => {
    const user = userEvent.setup()
    mockSignIn.mockResolvedValue({
      data: { user: { id: 'user-id', email_confirmed_at: new Date().toISOString() } },
      error: null,
    })

    render(<LoginPage />)

    await user.type(screen.getByLabelText(/email/i), '  TEST@EXAMPLE.COM  ')
    await user.type(screen.getByLabelText(/нууц үг/i), 'password123')
    await user.click(screen.getByRole('button', { name: /нэвтрэх/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com', // trimmed and lowercased
        password: 'password123',
      })
    })
  })
})

