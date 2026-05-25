'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Conversation, Project } from '@/types'

export function useConversations(userId?: string) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)

    const [convRes, projRes] = await Promise.all([
      supabase
        .from('conversations')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(100),
      supabase
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('name'),
    ])

    if (convRes.data) setConversations(convRes.data)
    if (projRes.data) setProjects(projRes.data)
    setLoading(false)
  }, [userId])

  useEffect(() => {
    load()
  }, [load])

  async function createConversation(title = 'Nova conversa', model = 'gpt-4o', projectId?: string) {
    if (!userId) return null
    const { data } = await supabase
      .from('conversations')
      .insert({ user_id: userId, title, model, project_id: projectId ?? null })
      .select()
      .single()
    if (data) {
      setConversations((prev) => [data, ...prev])
    }
    return data
  }

  async function updateTitle(id: string, title: string) {
    await supabase.from('conversations').update({ title }).eq('id', id)
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c))
    )
  }

  async function deleteConversation(id: string) {
    await supabase.from('conversations').delete().eq('id', id)
    setConversations((prev) => prev.filter((c) => c.id !== id))
  }

  async function getMessages(conversationId: string) {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at')
    return data ?? []
  }

  return {
    conversations,
    projects,
    loading,
    reload: load,
    createConversation,
    updateTitle,
    deleteConversation,
    getMessages,
  }
}
