// app/diary/[id]/edit/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DiaryForm from '@/components/DiaryForm'

export default async function EditDiaryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // ФШ4.10: Хэрэглэгч зөвхөн өөрийн тэмдэглэлээ засварлах боломжтой
  const { data: entry, error } = await supabase
    .from('diary_entries')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !entry) {
    redirect('/diary')
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-black dark:text-zinc-50">
          Тэмдэглэл засах
        </h1>
        <DiaryForm entry={entry} />
      </div>
    </div>
  )
}

