import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data } = await supabase
    .from('conversations')
    .select('*, messages(count)')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(100)

  return NextResponse.json(data ?? [])
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json()
  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await supabase.from('conversations').delete().eq('id', id).eq('user_id', user.id)
  return NextResponse.json({ ok: true })
}
