'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { AudioRecorder } from '@/components/studio/AudioRecorder'
import { ScriptViewer } from '@/components/studio/ScriptViewer'
import { LessonCard } from '@/components/studio/LessonCard'
import { createClient } from '@/lib/supabase'
import { useConversations } from '@/hooks/useConversations'
import { Plus, Mic, Loader2, Video } from 'lucide-react'
import type { Lesson, LessonStep, LessonAction } from '@/types'

type ProcessState = 'idle' | 'transcribing' | 'generating' | 'done' | 'error'

interface ScriptData {
  title: string
  summary?: string
  steps: LessonStep[]
  actions: LessonAction[]
  transcript?: string
  keywords?: string[]
}

export default function StudioPage() {
  const [userId, setUserId] = useState<string | undefined>()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [processState, setProcessState] = useState<ProcessState>('idle')
  const [processError, setProcessError] = useState<string | null>(null)
  const [scriptData, setScriptData] = useState<ScriptData | null>(null)
  const [transcript, setTranscript] = useState('')

  const supabase = createClient()
  const { conversations, projects } = useConversations(userId)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id)
      if (user) loadLessons(user.id)
    })
  }, [])

  async function loadLessons(uid: string) {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
    if (data) setLessons(data)
  }

  async function handleAudioReady(blob: Blob, filename: string) {
    setProcessState('transcribing')
    setProcessError(null)
    setScriptData(null)

    // Create a lesson record
    let lessonId: string | undefined
    if (userId) {
      const { data } = await supabase
        .from('lessons')
        .insert({ user_id: userId, title: 'Processando…', status: 'processing' })
        .select()
        .single()
      lessonId = data?.id
      if (data) setLessons((prev) => [data, ...prev])
    }

    try {
      // Step 1: Transcribe
      const fd = new FormData()
      fd.append('audio', blob, filename)
      if (lessonId) fd.append('lesson_id', lessonId)

      const tRes = await fetch('/api/transcribe', { method: 'POST', body: fd })
      if (!tRes.ok) throw new Error('Falha na transcrição')
      const { transcript: text } = await tRes.json()
      setTranscript(text)

      // Step 2: Generate script
      setProcessState('generating')
      const sRes = await fetch('/api/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text, lesson_id: lessonId }),
      })
      if (!sRes.ok) throw new Error('Falha na geração do roteiro')
      const { script } = await sRes.json()

      setScriptData({ ...script, transcript: text })
      setProcessState('done')

      // Update lesson list
      if (userId) loadLessons(userId)
    } catch (err) {
      console.error(err)
      setProcessError((err as Error).message)
      setProcessState('error')
    }
  }

  async function deleteLesson(id: string) {
    await supabase.from('lessons').delete().eq('id', id)
    setLessons((prev) => prev.filter((l) => l.id !== id))
    if (selectedLesson?.id === id) setSelectedLesson(null)
  }

  return (
    <div className="flex h-screen bg-surface-0">
      <Sidebar
        conversations={conversations}
        projects={projects}
        onNewChat={() => {}}
        onSelectConversation={() => {}}
      />

      <main className="flex-1 flex min-w-0 overflow-hidden">
        {/* Lessons list */}
        <aside className="w-64 border-r border-border flex flex-col bg-surface-1 flex-shrink-0">
          <div className="px-3 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video size={14} className="text-accent-light" />
              <span className="text-sm font-semibold text-white">Aulas</span>
            </div>
            <button
              onClick={() => { setSelectedLesson(null); setScriptData(null); setProcessState('idle') }}
              className="w-6 h-6 rounded-md bg-surface-3 hover:bg-surface-4 flex items-center justify-center text-gray-400 hover:text-gray-200 transition-colors"
            >
              <Plus size={13} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {lessons.length === 0 && (
              <div className="text-xs text-gray-600 text-center py-8 px-3 leading-relaxed">
                Grave uma narração para criar sua primeira aula
              </div>
            )}
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                selected={selectedLesson?.id === lesson.id}
                onClick={() => {
                  setSelectedLesson(lesson)
                  if (lesson.script) {
                    const s = lesson.script as ScriptData
                    setScriptData({ ...s, transcript: lesson.transcript })
                    setProcessState('done')
                  }
                }}
                onDelete={() => deleteLesson(lesson.id)}
              />
            ))}
          </div>
        </aside>

        {/* Main area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <h1 className="text-lg font-semibold text-white">Estúdio de Aulas</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Grave ou envie uma narração. A IA transcreve e gera o roteiro operacional.
            </p>
          </div>

          {/* Recorder */}
          {(processState === 'idle' || processState === 'error') && (
            <AudioRecorder onAudioReady={handleAudioReady} />
          )}

          {/* Processing states */}
          {(processState === 'transcribing' || processState === 'generating') && (
            <div className="bg-surface-2 border border-border rounded-2xl p-8 flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center">
                <Loader2 size={22} className="text-accent-light animate-spin" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-white">
                  {processState === 'transcribing'
                    ? 'Transcrevendo narração…'
                    : 'Gerando roteiro operacional…'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {processState === 'transcribing'
                    ? 'Whisper está processando o áudio'
                    : 'GPT-4o está estruturando os passos e ações'}
                </p>
              </div>
              {transcript && processState === 'generating' && (
                <div className="w-full max-w-lg bg-surface-3 rounded-xl p-4 text-xs text-gray-400 leading-relaxed max-h-32 overflow-y-auto">
                  {transcript}
                </div>
              )}
            </div>
          )}

          {processState === 'error' && processError && (
            <div className="bg-red-900/10 border border-red-800/30 rounded-xl p-4 text-sm text-red-400">
              {processError}
            </div>
          )}

          {/* Script result */}
          {processState === 'done' && scriptData && (
            <ScriptViewer
              title={scriptData.title}
              summary={scriptData.summary}
              steps={scriptData.steps ?? []}
              actions={scriptData.actions ?? []}
              transcript={scriptData.transcript}
              keywords={scriptData.keywords}
            />
          )}

          {/* New lesson button after done */}
          {processState === 'done' && (
            <button
              onClick={() => { setProcessState('idle'); setScriptData(null); setTranscript('') }}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface-2 border border-border rounded-xl text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-3 transition-colors"
            >
              <Mic size={14} />
              Gravar nova aula
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
