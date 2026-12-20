import {
  AiAssistRequest,
  AiAssistResponse,
  AiProviderId,
  AppSettings,
} from '@/types/document';

export type ResolvedAiProvider = Exclude<AiProviderId, 'auto'>;

export interface AiChatRequest {
  systemPrompt: string;
  userPrompt: string;
  settings: Partial<AppSettings>;
  timeoutMs?: number;
}

export type AiChatResponse =
  | {
      success: true;
      result: string;
      provider: ResolvedAiProvider;
      providerLabel: string;
      modelUsed: string;
      latencyMs: number;
    }
  | {
      success: false;
      error: string;
      statusCode?: number;
      needsApiKey?: boolean;
    };

const PROVIDER_META: Record<
  ResolvedAiProvider,
  { label: string; defaultModel: string; endpoint?: string }
> = {
  gemini: {
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
  },
  openai: {
    label: 'OpenAI (GPT)',
    defaultModel: 'gpt-4o-mini',
    endpoint: 'https://api.openai.com/v1/chat/completions',
  },
  anthropic: {
    label: 'Anthropic Claude',
    defaultModel: 'claude-sonnet-4-20250514',
    endpoint: 'https://api.anthropic.com/v1/messages',
  },
  groq: {
    label: 'Groq',
    defaultModel: 'llama-3.3-70b-versatile',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
  },
  openrouter: {
    label: 'OpenRouter',
    defaultModel: 'google/gemini-2.5-flash',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
  },
  deepseek: {
    label: 'DeepSeek',
    defaultModel: 'deepseek-chat',
    endpoint: 'https://api.deepseek.com/chat/completions',
  },
  xai: {
    label: 'xAI (Grok)',
    defaultModel: 'grok-2-latest',
    endpoint: 'https://api.x.ai/v1/chat/completions',
  },
  custom: {
    label: 'Custom OpenAI-Compatible',
    defaultModel: 'gpt-4o-mini',
  },
};

export const AI_PROVIDER_OPTIONS: { key: AiProviderId; label: string }[] = [
  { key: 'auto', label: 'Auto-Detect' },
  { key: 'gemini', label: 'Gemini' },
  { key: 'openai', label: 'OpenAI' },
  { key: 'anthropic', label: 'Claude' },
  { key: 'groq', label: 'Groq' },
  { key: 'openrouter', label: 'OpenRouter' },
  { key: 'deepseek', label: 'DeepSeek' },
  { key: 'xai', label: 'Grok' },
  { key: 'custom', label: 'Custom' },
];

export function resolveApiKey(settings: Partial<AppSettings>): string {
  return (settings.aiApiKey ?? '').trim() || (settings.geminiApiKey ?? '').trim();
}

export function detectAiProvider(
  apiKey: string,
  providerPref?: AiProviderId,
  baseUrl?: string
): ResolvedAiProvider {
  if (providerPref && providerPref !== 'auto') {
    return providerPref;
  }
  const cleanUrl = (baseUrl ?? '').trim().toLowerCase();
  if (cleanUrl) {
    if (cleanUrl.includes('generativelanguage.googleapis.com')) return 'gemini';
    if (cleanUrl.includes('api.anthropic.com')) return 'anthropic';
    if (cleanUrl.includes('api.groq.com')) return 'groq';
    if (cleanUrl.includes('openrouter.ai')) return 'openrouter';
    if (cleanUrl.includes('api.deepseek.com')) return 'deepseek';
    if (cleanUrl.includes('api.x.ai')) return 'xai';
    return 'custom';
  }
  const key = apiKey.trim();
  if (key.startsWith('AIza')) return 'gemini';
  if (key.startsWith('sk-ant-')) return 'anthropic';
  if (key.startsWith('gsk_')) return 'groq';
  if (key.startsWith('sk-or-')) return 'openrouter';
  if (key.startsWith('xai-')) return 'xai';
  return 'openai';
}

export function getProviderDisplayInfo(
  provider: ResolvedAiProvider,
  customModel?: string
): { label: string; defaultModel: string; activeModel: string } {
  const meta = PROVIDER_META[provider];
  const trimmed = (customModel ?? '').trim();
  return {
    label: meta.label,
    defaultModel: meta.defaultModel,
    activeModel: trimmed || meta.defaultModel,
  };
}

function normalizeOpenAiEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return 'https://api.openai.com/v1/chat/completions';
  if (trimmed.endsWith('/chat/completions')) return trimmed;
  if (trimmed.endsWith('/v1')) return `${trimmed}/chat/completions`;
  return `${trimmed}/v1/chat/completions`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(
  apiKey: string,
  preferredModel: string,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number
): Promise<{ ok: true; text: string; model: string } | { ok: false; status: number; error: string }> {
  const candidates = Array.from(
    new Set([preferredModel, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'].filter(Boolean))
  );
  let lastStatus = 0;
  let lastError = 'Gemini API request failed.';

  for (const model of candidates) {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.35 },
        }),
      },
      timeoutMs
    );
    const data = (await res.json().catch(() => ({}))) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      error?: { message?: string };
    };
    if (res.ok) {
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim();
      if (!text) return { ok: false, status: 500, error: 'Gemini returned an empty response.' };
      return { ok: true, text, model };
    }
    lastStatus = res.status;
    lastError = data.error?.message || `Gemini HTTP ${res.status}`;
    if (res.status !== 404) break;
  }

  return { ok: false, status: lastStatus, error: lastError };
}

async function callAnthropic(
  apiKey: string,
  preferredModel: string,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number
): Promise<{ ok: true; text: string; model: string } | { ok: false; status: number; error: string }> {
  const candidates = Array.from(
    new Set([preferredModel, 'claude-sonnet-4-20250514', 'claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'].filter(Boolean))
  );
  let lastStatus = 0;
  let lastError = 'Anthropic Claude request failed.';

  for (const model of candidates) {
    const res = await fetchWithTimeout(
      'https://api.anthropic.com/v1/messages',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 8192,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      },
      timeoutMs
    );
    const data = (await res.json().catch(() => ({}))) as {
      content?: { type?: string; text?: string }[];
      error?: { message?: string };
    };
    if (res.ok) {
      const text = data.content
        ?.filter((c) => c.type === 'text' || typeof c.text === 'string')
        .map((c) => c.text ?? '')
        .join('')
        .trim();
      if (!text) return { ok: false, status: 500, error: 'Claude returned an empty response.' };
      return { ok: true, text, model };
    }
    lastStatus = res.status;
    lastError = data.error?.message || `Anthropic HTTP ${res.status}`;
    if (res.status !== 404) break;
  }

  return { ok: false, status: lastStatus, error: lastError };
}

async function callOpenAiCompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  timeoutMs: number
): Promise<{ ok: true; text: string; model: string } | { ok: false; status: number; error: string }> {
  const res = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    },
    timeoutMs
  );
  const data = (await res.json().catch(() => ({}))) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string } | string;
  };
  if (res.ok) {
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return { ok: false, status: 500, error: 'AI model returned an empty response.' };
    return { ok: true, text, model };
  }
  const msg =
    typeof data.error === 'string'
      ? data.error
      : data.error?.message || `AI API HTTP ${res.status}`;
  return { ok: false, status: res.status, error: msg };
}

export async function requestUniversalAiChat({
  systemPrompt,
  userPrompt,
  settings,
  timeoutMs = 55_000,
}: AiChatRequest): Promise<AiChatResponse> {
  const apiKey = resolveApiKey(settings);
  const startedAt = Date.now();

  if (!apiKey) {
    return {
      success: false,
      needsApiKey: true,
      error: 'No AI API key configured. Enter your Gemini, OpenAI, Claude, Groq, OpenRouter, or DeepSeek API key.',
    };
  }

  const provider = detectAiProvider(apiKey, settings.aiProvider, settings.aiBaseUrl);
  const info = getProviderDisplayInfo(provider, settings.aiModel);

  try {
    if (provider === 'gemini') {
      const res = await callGemini(apiKey, info.activeModel, systemPrompt, userPrompt, timeoutMs);
      if (res.ok) {
        return {
          success: true,
          result: res.text,
          provider,
          providerLabel: info.label,
          modelUsed: res.model,
          latencyMs: Date.now() - startedAt,
        };
      }
      return { success: false, statusCode: res.status, error: res.error };
    }

    if (provider === 'anthropic') {
      const res = await callAnthropic(apiKey, info.activeModel, systemPrompt, userPrompt, timeoutMs);
      if (res.ok) {
        return {
          success: true,
          result: res.text,
          provider,
          providerLabel: info.label,
          modelUsed: res.model,
          latencyMs: Date.now() - startedAt,
        };
      }
      return { success: false, statusCode: res.status, error: res.error };
    }

    const endpoint =
      provider === 'custom'
        ? normalizeOpenAiEndpoint(settings.aiBaseUrl ?? '')
        : PROVIDER_META[provider].endpoint ?? 'https://api.openai.com/v1/chat/completions';

    const res = await callOpenAiCompatible(
      endpoint,
      apiKey,
      info.activeModel,
      systemPrompt,
      userPrompt,
      timeoutMs
    );
    if (res.ok) {
      return {
        success: true,
        result: res.text,
        provider,
        providerLabel: info.label,
        modelUsed: res.model,
        latencyMs: Date.now() - startedAt,
      };
    }

    // If auto-detected an `sk-...` key as OpenAI and got 401, retry DeepSeek automatically
    if (
      (!settings.aiProvider || settings.aiProvider === 'auto') &&
      provider === 'openai' &&
      res.status === 401
    ) {
      const dsRes = await callOpenAiCompatible(
        PROVIDER_META.deepseek.endpoint!,
        apiKey,
        PROVIDER_META.deepseek.defaultModel,
        systemPrompt,
        userPrompt,
        timeoutMs
      );
      if (dsRes.ok) {
        return {
          success: true,
          result: dsRes.text,
          provider: 'deepseek',
          providerLabel: PROVIDER_META.deepseek.label,
          modelUsed: dsRes.model,
          latencyMs: Date.now() - startedAt,
        };
      }
    }

    return { success: false, statusCode: res.status, error: res.error };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        success: false,
        error: `AI request timed out after ${Math.round(timeoutMs / 1000)}s. Please try again.`,
      };
    }
    return {
      success: false,
      error: err instanceof Error ? `Network error: ${err.message}` : 'Unable to reach AI API.',
    };
  }
}

export async function requestAiAssist(
  payload: AiAssistRequest,
  settings: Partial<AppSettings>
): Promise<AiAssistResponse> {
  if (!payload.text.trim()) {
    return {
      success: false,
      error: 'Please select text or write content in the document first.',
    };
  }

  const apiKey = resolveApiKey(settings);
  if (apiKey) {
    const promptMap = {
      rewrite:
        'Rewrite the following text clearly and professionally. Keep the exact same language (Tamil/English) and preserve all numbers and facts. Return only the rewritten text.',
      grammar:
        'Fix spelling and grammar mistakes in the following text. Keep the exact same language (Tamil/English) and preserve all numbers and facts. Return only the corrected text.',
      summarize:
        'Summarize the following text clearly with concise bullet points. Keep the exact same language (Tamil/English). Return only the summary.',
    };
    const res = await requestUniversalAiChat({
      systemPrompt: promptMap[payload.action],
      userPrompt: payload.text,
      settings,
      timeoutMs: 30_000,
    });
    if (res.success) {
      return { success: true, result: res.result, latencyMs: res.latencyMs };
    }
    return { success: false, error: res.error, statusCode: res.statusCode };
  }

  const url = (settings.webhookUrl ?? '').trim();
  if (!url) {
    return {
      success: false,
      error: 'Add any AI API key (Gemini, OpenAI, Claude, Groq, OpenRouter, DeepSeek) or webhook URL in Settings.',
    };
  }

  const startedAt = Date.now();
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const headerName = (settings.headerName ?? 'x-ai-secret').trim() || 'x-ai-secret';
    if ((settings.webhookSecret ?? '').trim()) {
      headers[headerName] = settings.webhookSecret!.trim();
    }
    const response = await fetchWithTimeout(
      url,
      { method: 'POST', headers, body: JSON.stringify(payload) },
      25_000
    );
    const latencyMs = Date.now() - startedAt;
    const rawBody = await response.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
    } catch {
      parsed = null;
    }
    if (!response.ok) {
      return {
        success: false,
        statusCode: response.status,
        error:
          typeof parsed?.error === 'string'
            ? parsed.error
            : `Request failed with HTTP ${response.status}.`,
      };
    }
    if (parsed?.success === true && typeof parsed.result === 'string') {
      return { success: true, result: parsed.result, latencyMs };
    }
    return {
      success: false,
      error:
        typeof parsed?.error === 'string'
          ? parsed.error
          : 'Unexpected response format from AI webhook.',
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? `Network error: ${err.message}` : 'Unable to reach AI webhook.',
    };
  }
}
