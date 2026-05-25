import { NextRequest, NextResponse } from 'next/server'
import { generateScript } from '@/lib/openai'
import { createServerSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const { transcript, title, lesson_id } = await req.json()

  if (!transcript) {
    return NextResponse.json({ error: 'No transcript' }, { status: 400 })
  }

  try {
    const script = await generateScript(transcript, title)

    if (!script) {
      return NextResponse.json({ error: 'Failed to generate script' }, { status: 500 })
    }

    // Persist to lesson
    if (lesson_id) {
      const supabase = createServerSupabaseClient()
      await supabase
        .from('lessons')
        .update({
          title: script.title ?? title ?? 'Aula sem título',
          script,
          status: 'ready',
        })
        .eq('id', lesson_id)
    }

    return NextResponse.json({ script })
  } catch (err) {
    console.error('Script generation error:', err)
    return NextResponse.json({ error: 'Script generation failed' }, { status: 500 })
  }
}
