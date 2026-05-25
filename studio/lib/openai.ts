import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function streamChat(
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
  model = 'gpt-4o'
) {
  return openai.responses.create({
    model,
    input: messages,
    stream: true,
  })
}

export async function transcribeAudio(audioBuffer: Buffer, filename: string) {
  const file = new File([audioBuffer], filename, { type: 'audio/webm' })
  const response = await openai.audio.transcriptions.create({
    file,
    model: 'whisper-1',
    language: 'pt',
    response_format: 'verbose_json',
    timestamp_granularities: ['segment'],
  })
  return response
}

export async function generateScript(transcript: string, title?: string) {
  const response = await openai.responses.create({
    model: 'gpt-4o',
    input: [
      {
        role: 'system',
        content: `Você é um especialista em design instrucional e criação de tutoriais operacionais.
Sua tarefa é transformar narrações brutas em roteiros estruturados para aulas técnicas.

Retorne APENAS JSON válido com esta estrutura:
{
  "title": "título da aula",
  "summary": "resumo em 2-3 linhas",
  "steps": [
    {
      "index": 1,
      "title": "título do passo",
      "description": "descrição detalhada do que fazer",
      "duration": 30
    }
  ],
  "actions": [
    {
      "index": 1,
      "type": "click|type|navigate|explain|highlight",
      "target": "elemento ou URL alvo (opcional)",
      "value": "valor a digitar (opcional)",
      "description": "descrição da ação"
    }
  ],
  "keywords": ["palavra1", "palavra2"],
  "chapters": [
    {
      "title": "título do capítulo",
      "start_step": 1,
      "end_step": 3
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Transcrição da narração:\n\n${transcript}\n\n${title ? `Título sugerido: ${title}` : ''}`,
      },
    ],
  })

  const content = response.output_text
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) return JSON.parse(jsonMatch[0])
  } catch {}
  return null
}
