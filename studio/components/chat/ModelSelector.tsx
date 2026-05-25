'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Model } from '@/types'

const MODELS: { id: Model; label: string; description: string }[] = [
  { id: 'gpt-4o', label: 'GPT-4o', description: 'Melhor equilíbrio' },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', description: 'Mais rápido' },
  { id: 'o1', label: 'o1', description: 'Raciocínio profundo' },
  { id: 'o1-mini', label: 'o1-mini', description: 'Raciocínio rápido' },
]

interface ModelSelectorProps {
  value: Model
  onChange: (model: Model) => void
}

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false)
  const current = MODELS.find((m) => m.id === value) ?? MODELS[0]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-3 transition-colors"
      >
        <span className="font-medium">{current.label}</span>
        <ChevronDown size={13} className={cn('transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-20 w-48 bg-surface-2 border border-border rounded-xl shadow-xl overflow-hidden animate-fade-in">
            {MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => { onChange(model.id); setOpen(false) }}
                className={cn(
                  'w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-surface-3 transition-colors',
                  value === model.id && 'bg-accent/10'
                )}
              >
                <div>
                  <div className={cn('text-sm font-medium', value === model.id ? 'text-accent-light' : 'text-gray-200')}>
                    {model.label}
                  </div>
                  <div className="text-xs text-gray-500">{model.description}</div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
