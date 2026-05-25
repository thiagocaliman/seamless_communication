'use client'

import { useState } from 'react'
import {
  FileText,
  ListChecks,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Download,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LessonStep, LessonAction } from '@/types'

interface ScriptViewerProps {
  title: string
  summary?: string
  steps: LessonStep[]
  actions: LessonAction[]
  transcript?: string
  keywords?: string[]
}

const ACTION_ICONS: Record<string, string> = {
  click: '🖱️',
  type: '⌨️',
  navigate: '🔗',
  explain: '💬',
  highlight: '✨',
}

const ACTION_COLORS: Record<string, string> = {
  click: 'text-blue-400',
  type: 'text-green-400',
  navigate: 'text-yellow-400',
  explain: 'text-purple-400',
  highlight: 'text-orange-400',
}

export function ScriptViewer({
  title,
  summary,
  steps,
  actions,
  transcript,
  keywords,
}: ScriptViewerProps) {
  const [tab, setTab] = useState<'steps' | 'actions' | 'transcript'>('steps')
  const [copied, setCopied] = useState(false)
  const [expandedStep, setExpandedStep] = useState<number | null>(0)

  async function copyAll() {
    const text = steps
      .map((s) => `${s.index}. ${s.title}\n${s.description}`)
      .join('\n\n')
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function downloadScript() {
    const data = { title, summary, steps, actions, transcript, keywords }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.replace(/\s+/g, '-').toLowerCase()}-roteiro.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-surface-2 border border-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-white text-base">{title}</h3>
            {summary && (
              <p className="text-sm text-gray-400 mt-1 leading-relaxed">{summary}</p>
            )}
            {keywords && keywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded-full bg-accent/10 text-accent-light text-xs"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-1.5 flex-shrink-0">
            <button
              onClick={copyAll}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-3 hover:bg-surface-4 text-xs text-gray-300 transition-colors"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              Copiar
            </button>
            <button
              onClick={downloadScript}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-3 hover:bg-surface-4 text-xs text-gray-300 transition-colors"
            >
              <Download size={11} />
              JSON
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4 bg-surface-3 rounded-lg p-0.5 w-fit">
          {[
            { id: 'steps', icon: FileText, label: `Passos (${steps.length})` },
            { id: 'actions', icon: ListChecks, label: `Ações (${actions.length})` },
            ...(transcript ? [{ id: 'transcript', icon: FileText, label: 'Transcrição' }] : []),
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                tab === t.id
                  ? 'bg-surface-0 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-300'
              )}
            >
              <t.icon size={12} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2 max-h-[500px] overflow-y-auto">
        {tab === 'steps' &&
          steps.map((step) => (
            <div key={step.index} className="border border-border rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedStep(expandedStep === step.index ? null : step.index)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-3 transition-colors text-left"
              >
                <span className="w-6 h-6 rounded-lg bg-accent/20 text-accent-light text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {step.index}
                </span>
                <span className="flex-1 text-sm font-medium text-gray-200">{step.title}</span>
                {step.duration && (
                  <span className="text-xs text-gray-500 flex-shrink-0">{step.duration}s</span>
                )}
                {expandedStep === step.index ? (
                  <ChevronDown size={13} className="text-gray-500" />
                ) : (
                  <ChevronRight size={13} className="text-gray-500" />
                )}
              </button>
              {expandedStep === step.index && (
                <div className="px-4 pb-4 text-sm text-gray-400 leading-relaxed border-t border-border pt-3">
                  {step.description}
                </div>
              )}
            </div>
          ))}

        {tab === 'actions' &&
          actions.map((action) => (
            <div
              key={action.index}
              className="flex items-start gap-3 px-4 py-3 bg-surface-3 rounded-xl"
            >
              <span className="text-base flex-shrink-0 mt-0.5">
                {ACTION_ICONS[action.type] || '▶️'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-xs font-medium uppercase tracking-wide',
                      ACTION_COLORS[action.type] || 'text-gray-400'
                    )}
                  >
                    {action.type}
                  </span>
                  {action.target && (
                    <span className="text-xs text-gray-600 truncate max-w-[150px]">
                      {action.target}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-300 mt-0.5">{action.description}</p>
                {action.value && (
                  <code className="text-xs bg-surface-4 text-green-400 px-2 py-0.5 rounded mt-1 inline-block font-mono">
                    {action.value}
                  </code>
                )}
              </div>
            </div>
          ))}

        {tab === 'transcript' && transcript && (
          <div className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap px-2">
            {transcript}
          </div>
        )}
      </div>
    </div>
  )
}
