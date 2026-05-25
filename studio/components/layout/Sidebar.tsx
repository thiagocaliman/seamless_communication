'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  MessageSquare,
  Video,
  FolderOpen,
  Plus,
  Settings,
  ChevronDown,
  ChevronRight,
  Mic,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Conversation, Project } from '@/types'

interface SidebarProps {
  conversations: Conversation[]
  projects: Project[]
  activeConversationId?: string
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  collapsed?: boolean
}

export function Sidebar({
  conversations,
  projects,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  collapsed = false,
}: SidebarProps) {
  const pathname = usePathname()
  const [projectsOpen, setProjectsOpen] = useState(true)
  const [chatsOpen, setChatsOpen] = useState(true)

  const navItems = [
    { href: '/chat', icon: MessageSquare, label: 'Chat' },
    { href: '/studio', icon: Video, label: 'Estúdio de Aulas' },
  ]

  const grouped = groupByDate(conversations)

  if (collapsed) {
    return (
      <aside className="w-[52px] border-r border-border flex flex-col items-center py-3 gap-3 bg-surface-1">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
          <Sparkles size={14} className="text-white" />
        </div>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
              pathname.startsWith(item.href)
                ? 'bg-accent/20 text-accent-light'
                : 'text-gray-500 hover:text-gray-200 hover:bg-surface-3'
            )}
            title={item.label}
          >
            <item.icon size={16} />
          </Link>
        ))}
      </aside>
    )
  }

  return (
    <aside className="w-[260px] border-r border-border flex flex-col bg-surface-1 h-full">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <Sparkles size={13} className="text-white" />
          </div>
          <span className="font-semibold text-white text-sm">AI Studio</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-2 pt-3 pb-1 flex flex-col gap-0.5">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors',
              pathname.startsWith(item.href)
                ? 'bg-accent/15 text-accent-light font-medium'
                : 'text-gray-400 hover:text-gray-200 hover:bg-surface-3'
            )}
          >
            <item.icon size={15} />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* New chat button */}
      <div className="px-2 pt-1">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-3 transition-colors"
        >
          <Plus size={15} />
          Novo chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pt-2 space-y-3 min-h-0">
        {/* Projects */}
        {projects.length > 0 && (
          <div>
            <button
              onClick={() => setProjectsOpen(!projectsOpen)}
              className="w-full flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-300 transition-colors"
            >
              {projectsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Projetos
            </button>
            {projectsOpen && (
              <div className="mt-0.5 space-y-0.5">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/chat?project=${project.id}`}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-3 transition-colors"
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: project.color || '#7c3aed' }}
                    />
                    <span className="truncate">{project.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conversations grouped by date */}
        {Object.entries(grouped).map(([label, items]) => (
          <div key={label}>
            <div className="px-2 py-1 text-xs font-medium text-gray-500">{label}</div>
            <div className="space-y-0.5">
              {items.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => onSelectConversation(conv.id)}
                  className={cn(
                    'w-full text-left flex items-start gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors group',
                    activeConversationId === conv.id
                      ? 'bg-surface-3 text-white'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-surface-3'
                  )}
                >
                  <MessageSquare size={13} className="mt-0.5 flex-shrink-0 opacity-50" />
                  <span className="truncate">{conv.title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div className="border-t border-border p-2">
        <Link
          href="/settings"
          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-200 hover:bg-surface-3 transition-colors"
        >
          <Settings size={14} />
          Configurações
        </Link>
      </div>
    </aside>
  )
}

function groupByDate(conversations: Conversation[]) {
  const groups: Record<string, Conversation[]> = {}
  const now = new Date()

  for (const conv of conversations) {
    const d = new Date(conv.updated_at)
    const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
    let label: string
    if (diff === 0) label = 'Hoje'
    else if (diff === 1) label = 'Ontem'
    else if (diff < 7) label = 'Esta semana'
    else if (diff < 30) label = 'Este mês'
    else label = 'Anteriores'

    if (!groups[label]) groups[label] = []
    groups[label].push(conv)
  }
  return groups
}
