// app/register/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Email validation
    const trimmedEmail = email.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    if (!trimmedEmail) {
      setError('Email хаяг оруулах шаардлагатай')
      setLoading(false)
      return
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError('Хүчинтэй email хаяг оруулна уу (жишээ: user@example.com)')
      setLoading(false)
      return
    }

    // ФШ1.30: Нууц үгийн урт хамгийн багадаа 8 тэмдэгт
    if (password.length < 8) {
      setError('Нууц үгийн урт хамгийн багадаа 8 тэмдэгт байх ёстой')
      setLoading(false)
      return
    }

    try {
      const supabase = createClient()
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (signUpError) {
        // ФШ1.20: email давтагдахгүй байх - нэг email зөвхөн нэг удаа бүртгэгдэнэ
        const errorMsg = signUpError.message.toLowerCase()
        
        if (errorMsg.includes('already registered') || 
            errorMsg.includes('user already registered') ||
            errorMsg.includes('already exists') ||
            errorMsg.includes('email address is already registered') ||
            errorMsg.includes('duplicate key') ||
            errorMsg.includes('unique constraint')) {
          setError('Энэ email хаяг аль хэдийн бүртгэгдсэн байна. Өөр email хаяг ашиглана уу эсвэл нэвтрэх хуудас руу очно уу.')
        } else if (errorMsg.includes('invalid') || 
                   errorMsg.includes('email')) {
          setError('Хүчинтэй email хаяг оруулна уу. Зарим email domain хориглогдож байж болно.')
        } else {
          setError(signUpError.message || 'Бүртгэл үүсгэхэд алдаа гарлаа')
        }
        setLoading(false)
        return
      }

      if (data.user) {
        // Шууд нэвтрэх (email confirmation алгасах)
        router.push('/diary')
        router.refresh()
      }
    } catch (err) {
      setError('Алдаа гарлаа. Дахин оролдоно уу.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black px-4">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white dark:bg-zinc-900 p-8 shadow-lg">
        <div>
          <h2 className="text-3xl font-bold text-center text-black dark:text-zinc-50">
            Бүртгүүлэх
          </h2>
          <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Шинэ бүртгэл үүсгэх
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4">
              <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Нэр
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                placeholder="Нэрээ оруулна уу"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Нууц үг
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
                placeholder="Хамгийн багадаа 8 тэмдэгт"
                minLength={8}
              />
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Хамгийн багадаа 8 тэмдэгт
              </p>
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black dark:bg-zinc-50 dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
            </button>
          </div>
          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Аль хэдийн бүртгэлтэй юу? Нэвтрэх
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

