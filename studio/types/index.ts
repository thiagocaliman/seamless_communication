export interface User {
  id: string
  email: string
  name?: string
  avatar_url?: string
}

export interface Project {
  id: string
  user_id: string
  name: string
  description?: string
  color?: string
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: string
  user_id: string
  project_id?: string
  title: string
  model: string
  created_at: string
  updated_at: string
  messages?: Message[]
  project?: Project
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at: string
  attachments?: Attachment[]
}

export interface Attachment {
  id: string
  name: string
  type: string
  url: string
  size: number
}

export interface Lesson {
  id: string
  user_id: string
  project_id?: string
  title: string
  audio_url?: string
  transcript?: string
  script?: LessonStep[]
  actions?: LessonAction[]
  status: 'draft' | 'processing' | 'ready' | 'published'
  created_at: string
  updated_at: string
}

export interface LessonStep {
  index: number
  title: string
  description: string
  duration?: number
}

export interface LessonAction {
  index: number
  type: 'click' | 'type' | 'navigate' | 'explain' | 'highlight'
  target?: string
  value?: string
  description: string
}

export type Model =
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-4-turbo'
  | 'o1'
  | 'o1-mini'

export interface ChatRequest {
  conversation_id?: string
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[]
  model: Model
  system?: string
}

export interface TranscribeRequest {
  audio_url?: string
  lesson_id?: string
}

export interface ScriptRequest {
  transcript: string
  title?: string
  context?: string
}
