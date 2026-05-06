import { NextRequest } from 'next/server'
import { groq, GROQ_MODEL, buildSystemPrompt } from '@/lib/groq'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const { messages, context } = await req.json()

  const stream = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: buildSystemPrompt(context ?? {}) },
      ...messages.slice(-12),
    ],
    max_tokens: 512,
    temperature: 0.7,
    stream: true,
  })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? ''
        if (text) controller.enqueue(encoder.encode(text))
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Transfer-Encoding': 'chunked' },
  })
}
