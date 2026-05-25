import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/openai'
import { createServerSupabaseClient } from '@/lib/supabase'
import { generateTitle } from '@/lib/utils'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const { conversation_id, messages, model = 'gpt-4o' } = await req.json()

  if (!messages || messages.length === 0) {
    return NextResponse.json({ error: 'No messages' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  let convId = conversation_id

  // Persist conversation + user message in Supabase
  if (user) {
    if (!convId) {
      const userContent = messages[messages.length - 1]?.content ?? ''
      const title = generateTitle(userContent)
      const { data: conv } = await supabase
        .from('conversations')
        .insert({ user_id: user.id, title, model })
        .select()
        .single()
      convId = conv?.id
    }

    if (convId) {
      const lastMsg = messages[messages.length - 1]
      await supabase.from('messages').insert({
        conversation_id: convId,
        role: lastMsg.role,
        content: lastMsg.content,
      })
    }
  }

  // Build streaming response using OpenAI Responses API
  const encoder = new TextEncoder()
  let fullContent = ''

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await openai.responses.create({
          model,
          input: messages,
          stream: true,
        })

        for await (const event of response) {
          if (event.type === 'response.output_text.delta') {
            const delta = event.delta ?? ''
            fullContent += delta
            const data = `data: ${JSON.stringify({ delta })}\n\n`
            controller.enqueue(encoder.encode(data))
          }
        }

        // Persist assistant message
        if (user && convId && fullContent) {
          await supabase.from('messages').insert({
            conversation_id: convId,
            role: 'assistant',
            content: fullContent,
          })
          // Update conversation timestamp
          await supabase
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', convId)
        }

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (err) {
        console.error('Stream error:', err)
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: 'Stream error' })}\n\n`)
        )
        controller.close()
      }
    },
  })

  const headers: Record<string, string> = {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  }
  if (convId) headers['x-conversation-id'] = convId

  return new NextResponse(stream, { headers })
}
