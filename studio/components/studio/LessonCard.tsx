'use client'

import { FileText, Mic, Clock, CheckCircle, Loader2, Trash2 } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import type { Lesson } from '@/types'

interface LessonCardProps {
  lesson: Lesson
  selected?: boolean
  onClick: () => void
  onDelete?: () => void
}

const STATUS_CONFIG = {
  draft: { label: 'Rascunho', color: 'text-gray-500', icon: FileText },
  processing: { label: 'Processando…', color: 'text-yellow-400', icon: Loader2 },
  ready: { label: 'Pronto', color: 'text-green-400', icon: CheckCircle },
  published: { label: 'Publicado', color: 'text-accent-light', icon: CheckCircle },
}

export function LessonCard({ lesson, selected, onClick, onDelete }: LessonCardProps) {
  const status = STATUS_CONFIG[lesson.status]
  const StatusIcon = status.icon

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative flex flex-col gap-2 p-4 rounded-xl border cursor-pointer transition-all',
        selected
          ? 'border-accent/60 bg-accent/5'
          : 'border-border bg-surface-2 hover:border-border-light hover:bg-surface-3'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-surface-3 flex items-center justify-center flex-shrink-0">
            <Mic size={14} className="text-accent-light" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-200 leading-tight line-clamp-1">
              {lesson.title}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">{formatDate(lesson.created_at)}</p>
          </div>
        </div>
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      <div className={cn('flex items-center gap-1.5 text-xs', status.color)}>
        <StatusIcon
          size={11}
          className={cn(lesson.status === 'processing' && 'animate-spin')}
        />
        {status.label}
        {lesson.script && (
          <span className="text-gray-600 ml-1">
            · {(lesson.script as { steps?: unknown[] }).steps?.length ?? 0} passos
          </span>
        )}
      </div>
    </div>
  )
}
