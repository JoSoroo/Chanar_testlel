// components/DiaryForm.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface DiaryEntry {
  id: string
  title: string
  content: string | null
  entry_date: string
}

interface DiaryFormProps {
  entry?: DiaryEntry
}

export default function DiaryForm({ entry }: DiaryFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [title, setTitle] = useState(entry?.title || '')
  const [content, setContent] = useState(entry?.content || '')
  const [entryDate, setEntryDate] = useState(
    entry?.entry_date || new Date().toISOString().split('T')[0]
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (entry) {
      setTitle(entry.title)
      setContent(entry.content || '')
      setEntryDate(entry.entry_date)
    }
  }, [entry])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // ФШ3.20: Гарчиг хоосон байж болохгүй
    if (!title.trim()) {
      setError('Гарчиг хоосон байж болохгүй')
      setLoading(false)
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      if (entry) {
        // ФШ4.20: Засварласан огноо, агуулга нь хадгалагдах
        const { error: updateError } = await supabase
          .from('diary_entries')
          .update({
            title: title.trim(),
            content: content.trim() || null,
            entry_date: entryDate,
            updated_at: new Date().toISOString(),
          })
          .eq('id', entry.id)
          .eq('user_id', user.id)

        if (updateError) {
          setError('Алдаа: ' + updateError.message)
          setLoading(false)
          return
        }
      } else {
        // ФШ3.10: Хэрэглэгч гарчиг, агуулга, огноо оруулж тэмдэглэл үүсгэнэ
        // ФШ3.30: Тэмдэглэл нь зөвхөн тухайн нэвтэрсэн хэрэглэгчтэй холбогдсон байна
        const { error: insertError } = await supabase
          .from('diary_entries')
          .insert({
            title: title.trim(),
            content: content.trim() || null,
            entry_date: entryDate,
            user_id: user.id,
          })

        if (insertError) {
          setError('Алдаа: ' + insertError.message)
          setLoading(false)
          return
        }
      }

      router.push('/diary')
      router.refresh()
    } catch (err) {
      setError('Алдаа гарлаа. Дахин оролдоно уу.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Гарчиг <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
          placeholder="Тэмдэглэлийн гарчиг"
        />
      </div>

      <div>
        <label
          htmlFor="entry_date"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Огноо
        </label>
        <input
          id="entry_date"
          type="date"
          required
          value={entryDate}
          onChange={(e) => setEntryDate(e.target.value)}
          className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      <div>
        <label
          htmlFor="content"
          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Агуулга
        </label>
        <textarea
          id="content"
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
          placeholder="Тэмдэглэлийн агуулга..."
        />
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-black dark:bg-zinc-50 px-4 py-2 text-sm font-medium text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading
            ? entry
              ? 'Хадгалж байна...'
              : 'Үүсгэж байна...'
            : entry
              ? 'Хадгалах'
              : 'Үүсгэх'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/diary')}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2"
        >
          Цуцлах
        </button>
      </div>
    </form>
  )
}

