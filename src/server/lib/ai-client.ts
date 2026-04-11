/**
 * ─── Centralized AI Client ────────────────────────────────────────────────────
 * Routes requests through Gemini → Grok → DeepSeek with automatic fallback.
 * Each provider has a 30-second timeout. On rate-limit (429) or any error,
 * the next provider is tried automatically.
 */

interface AICallOptions {
  prompt: string
  systemPrompt?: string
  maxTokens?: number
  temperature?: number
  timeoutMs?: number
}

interface ProviderResult {
  text: string
  provider: 'gemini' | 'grok' | 'deepseek'
}

// ─── Gemini ────────────────────────────────────────────────────────────────────

async function callGemini(opts: AICallOptions): Promise<ProviderResult> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not set')

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), opts.timeoutMs ?? 30000)

  try {
    const body: Record<string, unknown> = {
      contents: [{ role: 'user', parts: [{ text: opts.prompt }] }],
      generationConfig: {
        temperature: opts.temperature ?? 0.6,
        maxOutputTokens: opts.maxTokens ?? 2000,
      },
    }
    if (opts.systemPrompt) {
      body.system_instruction = { parts: [{ text: opts.systemPrompt }] }
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    )

    if (res.status === 429) throw new Error('RATE_LIMIT')
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`)

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (!text) throw new Error('Gemini empty response')
    return { text, provider: 'gemini' }
  } finally {
    clearTimeout(t)
  }
}

// ─── Grok ──────────────────────────────────────────────────────────────────────

async function callGrok(opts: AICallOptions): Promise<ProviderResult> {
  const apiKey = process.env.GROK_API_KEY
  if (!apiKey) throw new Error('GROK_API_KEY not set')

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), opts.timeoutMs ?? 30000)

  try {
    const messages: Array<{ role: string; content: string }> = []
    if (opts.systemPrompt) {
      messages.push({ role: 'system', content: opts.systemPrompt })
    }
    messages.push({ role: 'user', content: opts.prompt })

    const res = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'grok-3-mini',
        messages,
        temperature: opts.temperature ?? 0.6,
        max_tokens: opts.maxTokens ?? 2000,
      }),
      signal: controller.signal,
    })

    if (res.status === 429) throw new Error('RATE_LIMIT')
    if (!res.ok) throw new Error(`Grok HTTP ${res.status}`)

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const text = data.choices?.[0]?.message?.content ?? ''
    if (!text) throw new Error('Grok empty response')
    return { text, provider: 'grok' }
  } finally {
    clearTimeout(t)
  }
}

// ─── DeepSeek ─────────────────────────────────────────────────────────────────

async function callDeepSeek(opts: AICallOptions): Promise<ProviderResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY not set')

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), opts.timeoutMs ?? 30000)

  try {
    const messages: Array<{ role: string; content: string }> = []
    if (opts.systemPrompt) {
      messages.push({ role: 'system', content: opts.systemPrompt })
    }
    messages.push({ role: 'user', content: opts.prompt })

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        temperature: opts.temperature ?? 0.6,
        max_tokens: opts.maxTokens ?? 2000,
      }),
      signal: controller.signal,
    })

    if (res.status === 429) throw new Error('RATE_LIMIT')
    if (!res.ok) throw new Error(`DeepSeek HTTP ${res.status}`)

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const text = data.choices?.[0]?.message?.content ?? ''
    if (!text) throw new Error('DeepSeek empty response')
    return { text, provider: 'deepseek' }
  } finally {
    clearTimeout(t)
  }
}

// ─── Public interface: try providers in order with fallback ───────────────────

/**
 * Call AI with automatic fallback: Gemini → Grok → DeepSeek.
 * On rate-limit/error the next provider is tried immediately.
 * Throws only if ALL providers fail.
 */
export async function callAI(opts: AICallOptions): Promise<ProviderResult> {
  const providers = [
    { name: 'gemini', fn: callGemini },
    { name: 'grok', fn: callGrok },
    { name: 'deepseek', fn: callDeepSeek },
  ] as const

  const errors: string[] = []

  for (const provider of providers) {
    try {
      const result = await provider.fn(opts)
      return result
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.warn(`[AI] ${provider.name} failed: ${msg}`)
      errors.push(`${provider.name}: ${msg}`)
    }
  }

  throw new Error(`All AI providers failed. Errors: ${errors.join(' | ')}`)
}

/**
 * Lightweight one-shot helper — strips markdown fences and returns plain text.
 */
export async function callAIText(opts: AICallOptions): Promise<string> {
  const result = await callAI(opts)
  return result.text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/gi, '')
    .trim()
}
