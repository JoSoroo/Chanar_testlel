// app/diary/new/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DiaryForm from '@/components/DiaryForm'

export default async function NewDiaryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-black dark:text-zinc-50">
          Шинэ тэмдэглэл үүсгэх
        </h1>
        <DiaryForm />
      </div>
    </div>
  )
}

