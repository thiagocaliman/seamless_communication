import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/openai'
import { createServerSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 120

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const audioFile = formData.get('audio') as File | null
  const lessonId = formData.get('lesson_id') as string | null

  if (!audioFile) {
    return NextResponse.json({ error: 'No audio file' }, { status: 400 })
  }

  try {
    const transcript = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'pt',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment'],
    })

    const text = transcript.text

    // Update lesson if ID provided
    if (lessonId) {
      const supabase = createServerSupabaseClient()
      await supabase
        .from('lessons')
        .update({ transcript: text, status: 'processing' })
        .eq('id', lessonId)
    }

    return NextResponse.json({
      transcript: text,
      segments: (transcript as { segments?: unknown[] }).segments ?? [],
      duration: (transcript as { duration?: number }).duration ?? 0,
    })
  } catch (err) {
    console.error('Transcription error:', err)
    return NextResponse.json({ error: 'Transcription failed' }, { status: 500 })
  }
}
