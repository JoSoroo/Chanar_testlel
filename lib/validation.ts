// lib/validation.ts
// Utility functions for validation (Unit testing-д ашиглах)

/**
 * Нууц үгийн хүчинтэй эсэхийг шалгах
 * ФШ1.30: Нууц үгийн урт хамгийн багадаа 8 тэмдэгт
 */
export function isValidPassword(password: string): boolean {
  if (!password) return false
  if (password.length < 8) return false
  return true
}

/**
 * Email хаягийн хүчинтэй эсэхийг шалгах
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim().toLowerCase())
}

/**
 * Гарчиг хоосон эсэхийг шалгах
 * ФШ3.20: Гарчиг хоосон байж болохгүй
 */
export function isValidTitle(title: string): boolean {
  return title.trim().length > 0
}

/**
 * Email-ийг normalize хийх (trim, lowercase)
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

