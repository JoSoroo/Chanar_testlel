// __tests__/unit/validation.test.ts
// Unit Testing - Цагаан хайрцаг тестлэл (White-box Testing)
// Branch coverage = 100% хангах

import { isValidPassword, isValidEmail, isValidTitle, normalizeEmail } from '@/lib/validation'

describe('isValidPassword - Нууц үгийн validation', () => {
  // Test 1: password = "" → false (1-р if салбар)
  test('returns false when password is empty', () => {
    expect(isValidPassword('')).toBe(false)
    expect(isValidPassword(null as any)).toBe(false)
    expect(isValidPassword(undefined as any)).toBe(false)
  })

  // Test 2: password = "abc" → false (2-р if салбар)
  test('returns false when password shorter than 8', () => {
    expect(isValidPassword('abc')).toBe(false)
    expect(isValidPassword('1234567')).toBe(false)
    expect(isValidPassword('short')).toBe(false)
  })

  // Test 3: password = "password123" → true (return true салбар)
  test('returns true when password is valid (>= 8 characters)', () => {
    expect(isValidPassword('password123')).toBe(true)
    expect(isValidPassword('12345678')).toBe(true)
    expect(isValidPassword('verylongpassword')).toBe(true)
  })
})

describe('isValidEmail - Email хаягийн validation', () => {
  test('returns false when email is empty', () => {
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail(null as any)).toBe(false)
    expect(isValidEmail(undefined as any)).toBe(false)
  })

  test('returns false for invalid email formats', () => {
    expect(isValidEmail('invalid')).toBe(false)
    expect(isValidEmail('invalid@')).toBe(false)
    expect(isValidEmail('@example.com')).toBe(false)
    expect(isValidEmail('invalid@example')).toBe(false)
    expect(isValidEmail('invalid @example.com')).toBe(false)
  })

  test('returns true for valid email formats', () => {
    expect(isValidEmail('user@example.com')).toBe(true)
    expect(isValidEmail('test.email@domain.co.uk')).toBe(true)
    expect(isValidEmail('admin@test.org')).toBe(true)
  })

  test('handles email with spaces (trim)', () => {
    expect(isValidEmail('  user@example.com  ')).toBe(true)
    expect(isValidEmail('USER@EXAMPLE.COM')).toBe(true) // lowercase conversion
  })
})

describe('isValidTitle - Гарчгийн validation', () => {
  test('returns false when title is empty', () => {
    expect(isValidTitle('')).toBe(false)
    expect(isValidTitle('   ')).toBe(false) // whitespace only
  })

  test('returns true when title has content', () => {
    expect(isValidTitle('Test Title')).toBe(true)
    expect(isValidTitle('  Test  ')).toBe(true) // trimmed
    expect(isValidTitle('A')).toBe(true)
  })
})

describe('normalizeEmail - Email normalize', () => {
  test('trims and lowercases email', () => {
    expect(normalizeEmail('  USER@EXAMPLE.COM  ')).toBe('user@example.com')
    expect(normalizeEmail('Test@Example.com')).toBe('test@example.com')
    expect(normalizeEmail('normal@email.com')).toBe('normal@email.com')
  })
})

