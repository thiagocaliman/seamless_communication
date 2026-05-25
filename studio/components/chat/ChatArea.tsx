'use client'

import { useEffect, useRef } from 'react'
import { MessageBubble } from './MessageBubble'
import { Sparkles } from 'lucide-react'
import type { Message } from '@/types'

interface ChatAreaProps {
  messages: Message[]
  streamingContent?: string
  isLoading?: boolean
}

const SUGGESTIONS = [
  'Crie um prompt para assistente de vendas',
  'Explique machine learning com analogias',
  'Como estruturo uma aula sobre IA?',
  'Gere um roteiro para tutorial de 10 minutos',
]

export function ChatArea({ messages, streamingContent, isLoading }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 gap-8">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto">
            <Sparkles size={22} className="text-accent-light" />
          </div>
          <h2 className="text-lg font-semibold text-white">Como posso ajudar?</h2>
          <p className="text-sm text-gray-500 max-w-xs">
            Converse, crie conteúdo, grave aulas e automatize tarefas.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 w-full max-w-lg">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              className="text-left px-3 py-2.5 rounded-xl border border-border bg-surface-2 hover:bg-surface-3 hover:border-accent/30 transition-all text-sm text-gray-400 hover:text-gray-200"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    )
  }

  const streamingMsg: Message | undefined = streamingContent
    ? {
        id: 'streaming',
        conversation_id: '',
        role: 'assistant',
        content: streamingContent,
        created_at: new Date().toISOString(),
      }
    : undefined

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto py-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {streamingMsg && (
          <MessageBubble message={streamingMsg} isStreaming />
        )}
        {isLoading && !streamingContent && (
          <div className="flex gap-3 px-4 py-4">
            <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
              <Sparkles size={13} className="text-accent-light" />
            </div>
            <div className="flex items-center gap-1 mt-2">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
