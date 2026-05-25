'use client'

import { useRef, useState } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import { ArrowUp, Paperclip, Square, Mic } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MessageInputProps {
  onSend: (content: string, attachments?: File[]) => void
  onStop?: () => void
  isLoading?: boolean
  disabled?: boolean
  placeholder?: string
}

export function MessageInput({
  onSend,
  onStop,
  isLoading,
  disabled,
  placeholder = 'Envie uma mensagem…',
}: MessageInputProps) {
  const [value, setValue] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function submit() {
    const trimmed = value.trim()
    if (!trimmed && files.length === 0) return
    if (isLoading) return
    onSend(trimmed, files.length > 0 ? files : undefined)
    setValue('')
    setFiles([])
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)])
    }
  }

  const canSend = (value.trim().length > 0 || files.length > 0) && !disabled

  return (
    <div className="px-4 pb-4 pt-2">
      {/* File previews */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 px-1">
          {files.map((file, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 bg-surface-3 rounded-lg px-2.5 py-1.5 text-xs text-gray-300"
            >
              <Paperclip size={11} />
              <span className="max-w-[120px] truncate">{file.name}</span>
              <button
                onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                className="text-gray-500 hover:text-gray-200 ml-1"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input box */}
      <div className="relative flex items-end gap-2 bg-surface-2 border border-border rounded-2xl px-3 py-2.5 focus-within:border-accent/50 transition-colors">
        <button
          onClick={() => fileRef.current?.click()}
          className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0 mb-0.5"
          title="Anexar arquivo"
        >
          <Paperclip size={16} />
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*,audio/*,.pdf,.txt,.md,.json,.csv"
          onChange={handleFiles}
          className="hidden"
        />

        <TextareaAutosize
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          minRows={1}
          maxRows={8}
          disabled={disabled}
          className="flex-1 bg-transparent resize-none text-sm text-gray-200 placeholder-gray-600 outline-none leading-relaxed py-0.5"
        />

        {isLoading ? (
          <button
            onClick={onStop}
            className="flex-shrink-0 w-7 h-7 rounded-lg bg-surface-4 flex items-center justify-center text-gray-300 hover:bg-surface-3 transition-colors mb-0.5"
            title="Parar"
          >
            <Square size={13} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={!canSend}
            className={cn(
              'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all mb-0.5',
              canSend
                ? 'bg-accent hover:bg-accent-hover text-white'
                : 'bg-surface-3 text-gray-600 cursor-not-allowed'
            )}
            title="Enviar (Enter)"
          >
            <ArrowUp size={14} />
          </button>
        )}
      </div>

      <p className="text-center text-[11px] text-gray-700 mt-2">
        AI Studio pode cometer erros. Verifique informações importantes.
      </p>
    </div>
  )
}
