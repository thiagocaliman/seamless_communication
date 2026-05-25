'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { ChatArea } from '@/components/chat/ChatArea'
import { MessageInput } from '@/components/chat/MessageInput'
import { ModelSelector } from '@/components/chat/ModelSelector'
import { useChat } from '@/hooks/useChat'
import { useConversations } from '@/hooks/useConversations'
import { createClient } from '@/lib/supabase'
import type { Model } from '@/types'

export default function ChatPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [model, setModel] = useState<Model>('gpt-4o')
  const [activeConvId, setActiveConvId] = useState<string | undefined>()
  const [userId, setUserId] = useState<string | undefined>()

  const supabase = createClient()
  const { conversations, projects, createConversation, updateTitle, getMessages } =
    useConversations(userId)

  const {
    messages,
    streamingContent,
    isLoading,
    error,
    sendMessage,
    stop,
    loadMessages,
    reset,
  } = useChat({
    conversationId: activeConvId,
    model,
    onConversationCreated: (id) => {
      setActiveConvId(id)
    },
  })

  // Auth
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id)
    })
  }, [])

  // Load conversation from URL param
  useEffect(() => {
    const convParam = params.get('id')
    if (convParam && convParam !== activeConvId) {
      selectConversation(convParam)
    }
  }, [params])

  async function selectConversation(id: string) {
    reset()
    setActiveConvId(id)
    const msgs = await getMessages(id)
    loadMessages(msgs)
    router.replace(`/chat?id=${id}`, { scroll: false })
  }

  async function handleNewChat() {
    reset()
    setActiveConvId(undefined)
    router.replace('/chat', { scroll: false })
  }

  async function handleSend(content: string) {
    // Auto-generate title after first message
    if (messages.length === 0 && activeConvId) {
      const words = content.split(/\s+/).slice(0, 6).join(' ')
      await updateTitle(activeConvId, words)
    }
    await sendMessage(content)
  }

  return (
    <div className="flex h-screen bg-surface-0">
      <Sidebar
        conversations={conversations}
        projects={projects}
        activeConversationId={activeConvId}
        onNewChat={handleNewChat}
        onSelectConversation={selectConversation}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <ModelSelector value={model} onChange={setModel} />
        </div>

        <ChatArea
          messages={messages}
          streamingContent={streamingContent}
          isLoading={isLoading}
        />

        {error && (
          <div className="px-4 py-2 text-sm text-red-400 text-center bg-red-900/10">
            {error}
          </div>
        )}

        <MessageInput
          onSend={handleSend}
          onStop={stop}
          isLoading={isLoading}
          disabled={false}
        />
      </main>
    </div>
  )
}
