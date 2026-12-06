export type AiProviderId = "inception" | "agnes" | "groq";

export type AiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type ProviderConfig = {
  id: AiProviderId;
  label: string;
  baseUrl: string;
  model: string;
  keys: string[];
  reasoningEffort?: string;
};

export type KeyTestResult = {
  provider: AiProviderId;
  label: string;
  model: string;
  keyMask: string;
  status: "valid" | "rate_limited" | "invalid" | "error";
  httpStatus?: number;
  latencyMs: number;
  detail?: string;
};

function parseKeyList(multi?: string, single?: string): string[] {
  const raw = [multi || "", single || ""]
    .join(",")
    .split(",")
    .map((k) => k.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
  return [...new Set(raw)];
}

export function maskKey(key: string): string {
  if (key.length <= 12) return `${key.slice(0, 4)}***`;
  return `${key.slice(0, 8)}...${key.slice(-4)}`;
}

export function getAiProviders(): ProviderConfig[] {
  return [
    {
      id: "inception",
      label: "Inception Labs (Mercury)",
      baseUrl: (process.env.INCEPTION_API_BASE_URL || "https://api.inceptionlabs.ai/v1").replace(/\/+$/, ""),
      model: process.env.INCEPTION_MODEL || "mercury-2.5",
      keys: parseKeyList(process.env.INCEPTION_API_KEYS, process.env.INCEPTION_API_KEY),
      reasoningEffort: process.env.INCEPTION_REASONING_EFFORT || undefined,
    },
    {
      id: "agnes",
      label: "Agnes AI (DeepSeek)",
      baseUrl: (process.env.AGNES_API_BASE_URL || "https://apihub.agnes-ai.com/v1").replace(/\/+$/, ""),
      model: process.env.AGNES_MODEL || "agnes-3.0-flash",
      keys: parseKeyList(process.env.AGNES_API_KEYS, process.env.AGNES_API_KEY),
    },
    {
      id: "groq",
      label: "Groq (GPT-OSS 20B)",
      baseUrl: (process.env.GROQ_API_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/+$/, ""),
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      keys: parseKeyList(process.env.GROQ_API_KEYS, process.env.GROQ_API_KEY),
    },
  ];
}

export async function chatWithFallback(options: {
  messages: AiMessage[];
  temperature?: number;
  maxTokens?: number;
  preferredProvider?: AiProviderId;
}): Promise<{
  content: string;
  provider: AiProviderId;
  model: string;
  keyMask: string;
}> {
  const all = getAiProviders();
  const ordered = options.preferredProvider
    ? [...all.filter((p) => p.id === options.preferredProvider), ...all.filter((p) => p.id !== options.preferredProvider)]
    : all;

  const failures: string[] = [];
  const startedAt = Date.now();
  const maxAttempts = 6;
  let attempts = 0;

  for (const provider of ordered) {
    if (!provider.keys.length) continue;
    for (const key of provider.keys) {
      if (attempts >= maxAttempts || Date.now() - startedAt > 24000) {
        throw new Error(`AI request budget exceeded after ${attempts} attempts. ${failures.slice(0, 3).join(" | ")}`);
      }
      attempts++;
      try {
        const body: Record<string, unknown> = {
          model: provider.model,
          messages: options.messages,
          temperature: options.temperature ?? 0.5,
          max_tokens: options.maxTokens ?? 800,
        };
        if (provider.reasoningEffort) {
          body.reasoning_effort = provider.reasoningEffort;
        }
        const res = await fetch(`${provider.baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(12000),
        });

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          failures.push(`${provider.id}(${maskKey(key)}): HTTP ${res.status} ${text.slice(0, 120)}`);
          continue;
        }

        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (!content) {
          failures.push(`${provider.id}(${maskKey(key)}): empty response`);
          continue;
        }

        return {
          content,
          provider: provider.id,
          model: provider.model,
          keyMask: maskKey(key),
        };
      } catch (err) {
        failures.push(`${provider.id}(${maskKey(key)}): ${err instanceof Error ? err.message : "network error"}`);
      }
    }
  }

  throw new Error(`All AI providers failed. ${failures.slice(0, 5).join(" | ")}`);
}

async function testSingleKey(provider: ProviderConfig, key: string): Promise<KeyTestResult> {
  const started = Date.now();
  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: provider.model,
        messages: [{ role: "user", content: "Reply with OK" }],
        max_tokens: 4,
        temperature: 0,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const latencyMs = Date.now() - started;
    if (res.ok) {
      return {
        provider: provider.id,
        label: provider.label,
        model: provider.model,
        keyMask: maskKey(key),
        status: "valid",
        httpStatus: res.status,
        latencyMs,
      };
    }
    const text = await res.text().catch(() => "");
    const status = res.status === 429 ? "rate_limited" : res.status === 401 || res.status === 403 ? "invalid" : "error";
    return {
      provider: provider.id,
      label: provider.label,
      model: provider.model,
      keyMask: maskKey(key),
      status,
      httpStatus: res.status,
      latencyMs,
      detail: text.slice(0, 160),
    };
  } catch (err) {
    return {
      provider: provider.id,
      label: provider.label,
      model: provider.model,
      keyMask: maskKey(key),
      status: "error",
      latencyMs: Date.now() - started,
      detail: err instanceof Error ? err.message : "Request failed",
    };
  }
}

export async function testAiProviderKeys(targetProvider?: AiProviderId): Promise<KeyTestResult[]> {
  const providers = getAiProviders().filter((p) => !targetProvider || p.id === targetProvider);
  const tasks: Array<Promise<KeyTestResult>> = [];
  for (const provider of providers) {
    for (const key of provider.keys) {
      tasks.push(testSingleKey(provider, key));
    }
  }
  return Promise.all(tasks);
}
