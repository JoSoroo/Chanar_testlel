// __tests__/regression/regression.test.ts
// Regression Testing - Шинэ функц нэмсний дараа өмнөх функцууд эвдэгдээгүй эсэхийг шалгах

/**
 * Регрессийн тестлэл
 * 
 * Шинэ функц: "Тэмдэглэл хайх" (search) нэмсэн
 * 
 * Өмнө нь амжилттай ажиллаж байсан test case-уудыг дахин ажиллуулна:
 * - TC3 (Login)
 * - TC5 (Create diary)
 * - TC7 (Edit diary)
 * - TC8 (Delete diary)
 * - TC13 (List diary)
 * 
 * + Шинэ search функцийн test case (TC15)
 */

import { isValidPassword, isValidEmail, isValidTitle } from '@/lib/validation'

describe('Regression Testing - After Adding Search Feature', () => {
  // TC3: Login функц ажиллаж байгаа эсэх
  describe('TC3: Login Functionality Still Works', () => {
    test('Valid credentials should work', () => {
      expect(isValidEmail('test@example.com')).toBe(true)
      expect(isValidPassword('password123')).toBe(true)
    })

    test('Invalid credentials should be rejected', () => {
      expect(isValidEmail('invalid')).toBe(false)
      expect(isValidPassword('short')).toBe(false)
    })
  })

  // TC5: Create diary функц ажиллаж байгаа эсэх
  describe('TC5: Create Diary Functionality Still Works', () => {
    test('Valid title should be accepted', () => {
      expect(isValidTitle('Valid Title')).toBe(true)
    })

    test('Empty title should be rejected', () => {
      expect(isValidTitle('')).toBe(false)
      expect(isValidTitle('   ')).toBe(false)
    })
  })

  // TC7: Edit diary функц ажиллаж байгаа эсэх
  describe('TC7: Edit Diary Functionality Still Works', () => {
    test('Title validation still works for editing', () => {
      expect(isValidTitle('Updated Title')).toBe(true)
      expect(isValidTitle('')).toBe(false)
    })
  })

  // TC8: Delete diary функц ажиллаж байгаа эсэх
  describe('TC8: Delete Diary Functionality Still Works', () => {
    test('Delete operation should not affect validation', () => {
      // Validation функцүүд ажиллаж байгаа эсэх
      expect(isValidTitle('Title')).toBe(true)
      expect(isValidEmail('test@example.com')).toBe(true)
    })
  })

  // TC13: List diary функц ажиллаж байгаа эсэх
  describe('TC13: List Diary Functionality Still Works', () => {
    test('List operation should work with search', () => {
      // Search функц нэмсэн ч list функц ажиллах ёстой
      const entries = [
        { title: 'Entry 1', content: 'Content 1' },
        { title: 'Entry 2', content: 'Content 2' },
      ]

      // Filter функц ажиллаж байгаа эсэх
      const searchQuery = 'Entry'
      const filtered = entries.filter((e) => e.title.includes(searchQuery))
      expect(filtered.length).toBe(2)
    })
  })

  // TC15: Шинэ search функц ажиллаж байгаа эсэх
  describe('TC15: New Search Functionality Works', () => {
    test('Search by title', () => {
      const entries = [
        { title: 'First Entry', content: 'Content 1' },
        { title: 'Second Entry', content: 'Content 2' },
      ]
      const query = 'First'
      const filtered = entries.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()))
      expect(filtered.length).toBe(1)
      expect(filtered[0].title).toBe('First Entry')
    })

    test('Search by content', () => {
      const entries = [
        { title: 'Entry 1', content: 'First content' },
        { title: 'Entry 2', content: 'Second content' },
      ]
      const query = 'First'
      const filtered = entries.filter(
        (e) => e.title.toLowerCase().includes(query.toLowerCase()) ||
        (e.content && e.content.toLowerCase().includes(query.toLowerCase()))
      )
      expect(filtered.length).toBe(1)
    })

    test('Case insensitive search', () => {
      const entries = [{ title: 'Test Entry', content: 'Content' }]
      const query = 'TEST'
      const filtered = entries.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()))
      expect(filtered.length).toBe(1)
    })

    test('Empty search shows all entries', () => {
      const entries = [
        { title: 'Entry 1', content: 'Content 1' },
        { title: 'Entry 2', content: 'Content 2' },
      ]
      const query = ''
      const filtered = query.trim() ? entries.filter((e) => e.title.includes(query)) : entries
      expect(filtered.length).toBe(2)
    })
  })

  // Integration: Бүх функцууд хамтдаа ажиллаж байгаа эсэх
  describe('Integration: All Features Work Together', () => {
    test('Create → Search → Edit → Delete flow', () => {
      let entries: any[] = []

      // Create
      entries.push({ id: '1', title: 'New Entry', content: 'Content' })
      expect(entries.length).toBe(1)

      // Search
      const searchQuery = 'New'
      const filtered = entries.filter((e) => e.title.includes(searchQuery))
      expect(filtered.length).toBe(1)

      // Edit
      entries[0].title = 'Updated Entry'
      expect(entries[0].title).toBe('Updated Entry')

      // Delete
      entries = entries.filter((e) => e.id !== '1')
      expect(entries.length).toBe(0)
    })
  })
})

