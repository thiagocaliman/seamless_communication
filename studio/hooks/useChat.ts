'use client'

import { useState, useRef, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Message, Model } from '@/types'

interface UseChatOptions {
  conversationId?: string
  model?: Model
  onConversationCreated?: (id: string) => void
}

export function useChat({
  conversationId,
  model = 'gpt-4o',
  onConversationCreated,
}: UseChatOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [streamingContent, setStreamingContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const convIdRef = useRef<string | undefined>(conversationId)

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return
      setError(null)

      const userMsg: Message = {
        id: uuidv4(),
        conversation_id: convIdRef.current ?? '',
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, userMsg])
      setIsLoading(true)
      setStreamingContent('')

      const controller = new AbortController()
      abortRef.current = controller

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: convIdRef.current,
            messages: [...messages, userMsg].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            model,
          }),
          signal: controller.signal,
        })

        if (!res.ok) throw new Error(await res.text())

        const newConvId = res.headers.get('x-conversation-id')
        if (newConvId && !convIdRef.current) {
          convIdRef.current = newConvId
          onConversationCreated?.(newConvId)
        }

        const reader = res.body?.getReader()
        const decoder = new TextDecoder()
        let accumulated = ''

        if (reader) {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            const chunk = decoder.decode(value, { stream: true })

            for (const line of chunk.split('\n')) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6)
                if (data === '[DONE]') continue
                try {
                  const parsed = JSON.parse(data)
                  if (parsed.delta) {
                    accumulated += parsed.delta
                    setStreamingContent(accumulated)
                  }
                } catch {}
              }
            }
          }
        }

        const assistantMsg: Message = {
          id: uuidv4(),
          conversation_id: convIdRef.current ?? '',
          role: 'assistant',
          content: accumulated,
          created_at: new Date().toISOString(),
        }

        setMessages((prev) => [...prev, assistantMsg])
        setStreamingContent('')
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Erro ao enviar mensagem. Tente novamente.')
        }
      } finally {
        setIsLoading(false)
        setStreamingContent('')
      }
    },
    [messages, model, isLoading, onConversationCreated]
  )

  const stop = useCallback(() => {
    abortRef.current?.abort()
    setIsLoading(false)
    setStreamingContent('')
  }, [])

  const loadMessages = useCallback((msgs: Message[]) => {
    setMessages(msgs)
  }, [])

  const reset = useCallback(() => {
    setMessages([])
    setStreamingContent('')
    setIsLoading(false)
    setError(null)
    convIdRef.current = undefined
  }, [])

  return {
    messages,
    streamingContent,
    isLoading,
    error,
    sendMessage,
    stop,
    loadMessages,
    reset,
    conversationId: convIdRef.current,
  }
}
