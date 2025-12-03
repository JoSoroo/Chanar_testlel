// __tests__/components/DiaryForm.test.tsx
// Component Testing - DiaryForm component

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DiaryForm from '@/components/DiaryForm'

// Mock Next.js router
const mockPush = jest.fn()
const mockRefresh = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}))

// Mock Supabase
const mockInsert = jest.fn()
const mockUpdate = jest.fn()
const mockSupabase = {
  auth: {
    getUser: jest.fn().mockResolvedValue({
      data: { user: { id: 'test-user-id' } },
    }),
  },
  from: jest.fn(() => ({
    insert: mockInsert.mockResolvedValue({ error: null }),
    update: mockUpdate.mockReturnValue({
      eq: jest.fn().mockResolvedValue({ error: null }),
    }),
  })),
}

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => mockSupabase,
}))

describe('DiaryForm Component - Шинэ тэмдэглэл үүсгэх', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockInsert.mockResolvedValue({ error: null })
    mockUpdate.mockReturnValue({
      eq: jest.fn().mockResolvedValue({ error: null }),
    })
  })

  test('form fields render correctly', () => {
    render(<DiaryForm />)
    
    expect(screen.getByLabelText(/гарчиг/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/огноо/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/агуулга/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /үүсгэх/i })).toBeInTheDocument()
  })

  test('shows error when title is empty', async () => {
    const user = userEvent.setup()
    render(<DiaryForm />)

    // HTML5 validation will prevent submission, so we need to bypass it
    const titleInput = screen.getByLabelText(/гарчиг/i)
    const submitButton = screen.getByRole('button', { name: /үүсгэх/i })
    
    // Clear title and try to submit
    await user.clear(titleInput)
    await user.click(submitButton)

    // Check if form validation prevents submission
    await waitFor(() => {
      // Either HTML5 validation or our custom validation
      expect(titleInput).toBeInvalid()
    }, { timeout: 2000 })
  })

  test('submits form with valid data', async () => {
    const user = userEvent.setup()
    render(<DiaryForm />)

    // Form талбаруудыг бөглөх
    await user.type(screen.getByLabelText(/гарчиг/i), 'Test Title')
    
    // Date input-ийг зөв бөглөх
    const dateInput = screen.getByLabelText(/огноо/i) as HTMLInputElement
    await user.clear(dateInput)
    await user.type(dateInput, '2024-01-15')
    
    await user.type(screen.getByLabelText(/агуулга/i), 'Test content')

    // Submit хийх
    const submitButton = screen.getByRole('button', { name: /үүсгэх/i })
    await user.click(submitButton)

    // Wait for async operations
    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalled()
    }, { timeout: 3000 })
  })

  test('shows cancel button and navigates on cancel', async () => {
    const user = userEvent.setup()
    render(<DiaryForm />)

    const cancelButton = screen.getByRole('button', { name: /цуцлах/i })
    await user.click(cancelButton)

    expect(mockPush).toHaveBeenCalledWith('/diary')
  })
})

describe('DiaryForm Component - Тэмдэглэл засах', () => {
  const mockEntry = {
    id: 'entry-id',
    title: 'Original Title',
    content: 'Original Content',
    entry_date: '2024-01-15',
  }

  test('pre-fills form with existing entry data', () => {
    render(<DiaryForm entry={mockEntry} />)

    expect(screen.getByDisplayValue('Original Title')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Original Content')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2024-01-15')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /хадгалах/i })).toBeInTheDocument()
  })

  test('updates entry on submit', async () => {
    const user = userEvent.setup()
    render(<DiaryForm entry={mockEntry} />)

    // Гарчиг засах
    const titleInput = screen.getByLabelText(/гарчиг/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Updated Title')

    // Submit
    const submitButton = screen.getByRole('button', { name: /хадгалах/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockSupabase.from).toHaveBeenCalledWith('diary_entries')
    }, { timeout: 3000 })
    
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalled()
    }, { timeout: 2000 })
  })
})

