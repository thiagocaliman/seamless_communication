'use client'

import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Upload, Play, Pause, Trash2 } from 'lucide-react'
import { cn, formatFileSize } from '@/lib/utils'

interface AudioRecorderProps {
  onAudioReady: (blob: Blob, filename: string) => void
}

export function AudioRecorder({ onAudioReady }: AudioRecorderProps) {
  const [state, setState] = useState<'idle' | 'recording' | 'preview'>('idle')
  const [duration, setDuration] = useState(0)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [playing, setPlaying] = useState(false)

  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
    mediaRef.current = recorder
    chunksRef.current = []

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const url = URL.createObjectURL(blob)
      setAudioBlob(blob)
      setAudioUrl(url)
      setState('preview')
      stream.getTracks().forEach((t) => t.stop())
    }

    recorder.start(200)
    setState('recording')
    setDuration(0)
    timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000)
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current)
    mediaRef.current?.stop()
  }

  function discard() {
    setAudioUrl(null)
    setAudioBlob(null)
    setState('idle')
    setDuration(0)
  }

  function confirm() {
    if (!audioBlob) return
    const filename = `narration-${Date.now()}.webm`
    onAudioReady(audioBlob, filename)
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setAudioBlob(file)
    setAudioUrl(url)
    setState('preview')
    e.target.value = ''
  }

  function togglePlay() {
    if (!audioRef.current) return
    if (playing) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setPlaying(!playing)
  }

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="bg-surface-2 border border-border rounded-2xl p-6 space-y-4">
      <h3 className="text-sm font-semibold text-white">Gravação de Narração</h3>

      {state === 'idle' && (
        <div className="flex items-center gap-3">
          <button
            onClick={startRecording}
            className="flex items-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-sm text-white font-medium transition-colors"
          >
            <Mic size={15} />
            Gravar narração
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 bg-surface-3 hover:bg-surface-4 rounded-xl text-sm text-gray-300 font-medium transition-colors"
          >
            <Upload size={15} />
            Enviar áudio
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {state === 'recording' && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse-slow" />
            <span className="text-sm text-red-400 font-mono font-medium">
              {formatDuration(duration)}
            </span>
          </div>
          <div className="flex-1 h-8 bg-surface-3 rounded-lg overflow-hidden flex items-center px-2 gap-0.5">
            {Array.from({ length: 40 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-accent/60 rounded-full animate-pulse"
                style={{
                  height: `${20 + Math.random() * 60}%`,
                  animationDelay: `${i * 0.05}s`,
                }}
              />
            ))}
          </div>
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 rounded-xl text-sm text-white font-medium transition-colors"
          >
            <Square size={13} fill="currentColor" />
            Parar
          </button>
        </div>
      )}

      {state === 'preview' && audioUrl && audioBlob && (
        <div className="space-y-3">
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setPlaying(false)}
            className="hidden"
          />
          <div className="flex items-center gap-3 bg-surface-3 rounded-xl px-3 py-2.5">
            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white flex-shrink-0"
            >
              {playing ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
            </button>
            <div className="flex-1">
              <div className="text-sm text-gray-300 font-medium">Narração gravada</div>
              <div className="text-xs text-gray-500">{formatFileSize(audioBlob.size)}</div>
            </div>
            <button
              onClick={discard}
              className="text-gray-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={discard}
              className="flex-1 py-2 rounded-xl border border-border text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-3 transition-colors"
            >
              Descartar
            </button>
            <button
              onClick={confirm}
              className="flex-1 py-2 rounded-xl bg-accent hover:bg-accent-hover text-sm text-white font-medium transition-colors"
            >
              Transcrever e gerar roteiro
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
