// components/DiaryList.tsx
'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'

interface DiaryEntry {
  id: string
  title: string
  content: string | null
  entry_date: string
  created_at: string
  updated_at: string
}

interface DiaryListProps {
  entries: DiaryEntry[]
  error: any
}

export default function DiaryList({ entries, error }: DiaryListProps) {
  const router = useRouter()
  const supabase = createClient()
  const [searchQuery, setSearchQuery] = useState('')

  // Тэмдэглэл хайх функц
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) {
      return entries
    }

    const query = searchQuery.toLowerCase()
    return entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        (entry.content && entry.content.toLowerCase().includes(query)) ||
        entry.entry_date.includes(query)
    )
  }, [entries, searchQuery])

  const handleDelete = async (id: string) => {
    if (!confirm('Та энэ тэмдэглэлийг устгахдаа итгэлтэй байна уу?')) {
      return
    }

    const { error } = await supabase
      .from('diary_entries')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Алдаа гарлаа: ' + error.message)
    } else {
      router.refresh()
    }
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-4">
        <p className="text-sm text-red-800 dark:text-red-200">
          Алдаа: {error.message}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4 items-center">
        <Link
          href="/diary/new"
          className="inline-block rounded-md bg-black dark:bg-zinc-50 px-4 py-2 text-sm font-medium text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200"
        >
          + Шинэ тэмдэглэл
        </Link>
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Тэмдэглэл хайх..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-black dark:text-zinc-50 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
          />
        </div>
      </div>

      {filteredEntries.length === 0 && entries.length > 0 ? (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center">
          <p className="text-zinc-600 dark:text-zinc-400">
            "{searchQuery}" гэсэн тэмдэглэл олдсонгүй
          </p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center">
          <p className="text-zinc-600 dark:text-zinc-400">
            Тэмдэглэл байхгүй байна. Шинэ тэмдэглэл үүсгэх үү?
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-black dark:text-zinc-50 mb-2">
                    {entry.title}
                  </h2>
                  {entry.content && (
                    <p className="text-zinc-600 dark:text-zinc-400 mb-3 whitespace-pre-wrap">
                      {entry.content.length > 200
                        ? entry.content.substring(0, 200) + '...'
                        : entry.content}
                    </p>
                  )}
                  <p className="text-sm text-zinc-500 dark:text-zinc-500">
                    Огноо: {format(new Date(entry.entry_date), 'yyyy-MM-dd')}
                  </p>
                </div>
                <div className="ml-4 flex gap-2">
                  <Link
                    href={`/diary/${entry.id}/edit`}
                    className="rounded-md bg-zinc-200 dark:bg-zinc-700 px-3 py-1 text-sm font-medium text-black dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600"
                  >
                    Засах
                  </Link>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Устгах
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

