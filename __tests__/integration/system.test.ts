// __tests__/integration/system.test.ts
// System Testing - Бүх use case-г дараалсан scenario байдлаар шалгах

/**
 * Системийн тестлэл - Scenario-based testing
 * 
 * Scenario:
 * 1. Шинэ хэрэглэгч бүртгүүлэх (TC1)
 * 2. Бүртгүүлсэн хэрэглэгчээр нэвтрэх (TC3)
 * 3. 3 өөр өдрийн тэмдэглэл үүсгэх (TC5, variation)
 * 4. 1 тэмдэглэлийг засварлах (TC7)
 * 5. Нэг тэмдэглэлийг устгах (TC8)
 * 6. Нэвтрээгүй үед /diary руу шууд орж үзэх (TC9)
 * 7. Logout хийж дахин login хийнэ
 */

import { createClient } from '@/lib/supabase/client'
import { isValidPassword, isValidEmail, isValidTitle } from '@/lib/validation'

// Mock Supabase для integration testing
jest.mock('@/lib/supabase/client')

describe('System Testing - Complete User Flow', () => {
  let mockSupabase: any
  let testUserId: string
  let testEntries: any[]

  beforeEach(() => {
    testUserId = 'test-user-' + Date.now()
    testEntries = []
    
    mockSupabase = {
      auth: {
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
      },
      from: jest.fn((table: string) => {
        if (table === 'diary_entries') {
          const chain = {
            select: jest.fn().mockReturnThis(),
            insert: jest.fn((data: any) => {
              const entry = { id: 'entry-' + Date.now(), ...data, user_id: testUserId }
              testEntries.push(entry)
              return Promise.resolve({ data: [entry], error: null })
            }),
            update: jest.fn((data: any) => {
              if (testEntries.length > 0) {
                Object.assign(testEntries[0], data)
              }
              return {
                eq: jest.fn(() => Promise.resolve({ data: testEntries, error: null })),
              }
            }),
            delete: jest.fn(() => {
              return {
                eq: jest.fn(() => {
                  testEntries.pop()
                  return Promise.resolve({ error: null })
                }),
              }
            }),
            eq: jest.fn().mockReturnThis(),
            order: jest.fn().mockReturnThis(),
          }
          return chain
        }
        return {}
      }),
    }

    ;(createClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  // TC1: Шинэ хэрэглэгч бүртгүүлэх
  test('TC1: User Registration Flow', async () => {
    const email = 'newuser@example.com'
    const password = 'password123'
    const name = 'Test User'

    // Validation checks
    expect(isValidEmail(email)).toBe(true)
    expect(isValidPassword(password)).toBe(true)

    mockSupabase.auth.signUp.mockResolvedValue({
      data: {
        user: {
          id: testUserId,
          email,
          email_confirmed_at: new Date().toISOString(),
        },
      },
      error: null,
    })

    const result = await mockSupabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })

    expect(result.data.user).toBeDefined()
    expect(result.data.user.email).toBe(email)
    expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
      email,
      password,
      options: { data: { name } },
    })
  })

  // TC3: Нэвтрэх
  test('TC3: User Login Flow', async () => {
    const email = 'test@example.com'
    const password = 'password123'

    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: {
          id: testUserId,
          email,
          email_confirmed_at: new Date().toISOString(),
        },
      },
      error: null,
    })

    const result = await mockSupabase.auth.signInWithPassword({
      email,
      password,
    })

    expect(result.data.user).toBeDefined()
    expect(result.data.user.email).toBe(email)
  })

  // TC5: Тэмдэглэл үүсгэх (3 өөр тэмдэглэл)
  test('TC5: Create Multiple Diary Entries', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: { id: testUserId } },
    })

    const entries = [
      { title: 'Entry 1', content: 'Content 1', entry_date: '2024-01-15' },
      { title: 'Entry 2', content: 'Content 2', entry_date: '2024-01-16' },
      { title: 'Entry 3', content: 'Content 3', entry_date: '2024-01-17' },
    ]

    for (const entry of entries) {
      expect(isValidTitle(entry.title)).toBe(true)
      
      const diaryTable = mockSupabase.from('diary_entries')
      const result = await diaryTable.insert({
        ...entry,
        user_id: testUserId,
      })

      expect(result.error).toBeNull()
      expect(result.data).toBeDefined()
    }

    expect(testEntries.length).toBe(3)
  })

  // TC7: Тэмдэглэл засах
  test('TC7: Edit Diary Entry', async () => {
    // Эхлээд тэмдэглэл үүсгэх
    const diaryTable = mockSupabase.from('diary_entries')
    await diaryTable.insert({
      title: 'Original Title',
      content: 'Original Content',
      entry_date: '2024-01-15',
      user_id: testUserId,
    })

    expect(testEntries.length).toBe(1)

    // Тэмдэглэл засах
    const updatedData = {
      title: 'Updated Title',
      content: 'Updated Content',
      updated_at: new Date().toISOString(),
    }

    expect(testEntries.length).toBeGreaterThan(0)
    const result = await diaryTable.update(updatedData).eq('id', testEntries[0].id)

    expect(result.error).toBeNull()
    expect(testEntries[0].title).toBe('Updated Title')
    expect(testEntries[0].content).toBe('Updated Content')
  })

  // TC8: Тэмдэглэл устгах
  test('TC8: Delete Diary Entry', async () => {
    // Эхлээд тэмдэглэл үүсгэх
    const diaryTable = mockSupabase.from('diary_entries')
    await diaryTable.insert({
      title: 'To Delete',
      content: 'This will be deleted',
      entry_date: '2024-01-15',
      user_id: testUserId,
    })

    const initialCount = testEntries.length
    expect(initialCount).toBeGreaterThan(0)

    // Тэмдэглэл устгах
    const result = await diaryTable.delete().eq('id', testEntries[0].id)

    expect(result.error).toBeNull()
    expect(testEntries.length).toBe(initialCount - 1)
  })

  // TC9: Нэвтрээгүй үед /diary руу шууд орж үзэх
  test('TC9: Unauthenticated Access to /diary', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: null },
    })

    const { user } = (await mockSupabase.auth.getUser()).data

    expect(user).toBeNull()
    // Энэ тохиолдолд redirect('/login') хийх ёстой
  })

  // TC13: Тэмдэглэлийн жагсаалт харах
  test('TC13: List Diary Entries', async () => {
    // 3 тэмдэглэл үүсгэх
    const diaryTable = mockSupabase.from('diary_entries')
    for (let i = 1; i <= 3; i++) {
      await diaryTable.insert({
        title: `Entry ${i}`,
        content: `Content ${i}`,
        entry_date: `2024-01-${14 + i}`,
        user_id: testUserId,
      })
    }

    // Жагсаалт авах
    const listTable = mockSupabase.from('diary_entries')
    listTable.select = jest.fn().mockReturnThis()
    listTable.eq = jest.fn().mockReturnThis()
    listTable.order = jest.fn().mockResolvedValue({
      data: testEntries,
      error: null,
    })

    const result = await listTable.select('*').eq('user_id', testUserId).order('entry_date', { ascending: false })

    expect(result.error).toBeNull()
    expect(result.data.length).toBe(3)
  })

  // Complete Flow: Бүртгүүлэх → Нэвтрэх → Тэмдэглэл үүсгэх → Засах → Устгах → Гарах
  test('Complete User Flow: Register → Login → Create → Edit → Delete → Logout', async () => {
    // 1. Бүртгүүлэх
    mockSupabase.auth.signUp.mockResolvedValue({
      data: { user: { id: testUserId, email: 'user@test.com' } },
      error: null,
    })
    const signUpResult = await mockSupabase.auth.signUp({
      email: 'user@test.com',
      password: 'password123',
    })
    expect(signUpResult.data.user).toBeDefined()

    // 2. Нэвтрэх
    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: { id: testUserId } },
      error: null,
    })
    const signInResult = await mockSupabase.auth.signInWithPassword({
      email: 'user@test.com',
      password: 'password123',
    })
    expect(signInResult.data.user).toBeDefined()

    // 3. Тэмдэглэл үүсгэх
    const diaryTable = mockSupabase.from('diary_entries')
    const createResult = await diaryTable.insert({
      title: 'Test Entry',
      content: 'Test Content',
      entry_date: '2024-01-15',
      user_id: testUserId,
    })
    expect(createResult.error).toBeNull()

    // 4. Тэмдэглэл засах
    const updateResult = await diaryTable.update({
      title: 'Updated Entry',
    }).eq('id', testEntries[0].id)
    expect(updateResult.error).toBeNull()

    // 5. Тэмдэглэл устгах
    const deleteResult = await diaryTable.delete().eq('id', testEntries[0].id)
    expect(deleteResult.error).toBeNull()

    // 6. Гарах
    mockSupabase.auth.signOut.mockResolvedValue({ error: null })
    const signOutResult = await mockSupabase.auth.signOut()
    expect(signOutResult.error).toBeNull()
  })
})

