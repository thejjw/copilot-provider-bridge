// Provider catalog for VS Code Copilot BYOK (Custom Endpoint).
// Token budgets are client limits and may be below a provider's maximum.
//
// Invariant (per VS Code BYOK specification):
//   maxInputTokens = contextWindow - maxOutputTokens (maxInputTokens + maxOutputTokens <= contextWindow)

/**
 * Ids with built-in behavior beyond serving models (usage/quota fetchers,
 * diagnostics key checks). Custom catalog entries get arbitrary string ids.
 */
export type KnownProviderId = 'zai' | 'deepseek' | 'minimax' | 'kimi' | 'qwen' | 'gemini' | 'openrouter' | 'nvidia';

/** Any provider id from the catalog - built-in or user-defined. */
export type ProviderId = string;

/** Marker prefix used in secretInput names and chatLanguageModels.json groups we wrote. */
export const EXTENSION_MARKER = 'copilot-provider-bridge.';

export interface ProviderModel {
  /** Wire-format model id (sent to upstream API). */
  id: string;
  /** Display name in VS Code model picker. */
  name: string;
  /** Tool calling / function calling support. */
  toolCalling: boolean;
  /** Image / multimodal input support. */
  vision: boolean;
  /** Total context window size in tokens. */
  contextWindow: number;
  /** Max input tokens (derived as contextWindow - maxOutputTokens). */
  maxInputTokens: number;
  /** Max generation tokens allowed by model. */
  maxOutputTokens: number;
  /** Whether the model supports thinking / reasoning. */
  thinking?: boolean;
  /** Supported reasoning effort levels in VS Code model picker (e.g. ['low', 'high', 'max']). */
  supportsReasoningEffort?: string[];
  /** Wire format for reasoning effort ('messages' | 'chat-completions' | 'responses'). */
  reasoningEffortFormat?: 'messages' | 'chat-completions' | 'responses';
  /** Model-level URL override (e.g. if a multimodal variant uses OpenAI endpoint). */
  url?: string;
  /** Model-level API type override. */
  apiType?: 'messages' | 'chat-completions';
  /** Model-level request headers override. */
  requestHeaders?: Record<string, string>;
}

export interface Provider {
  id: ProviderId;
  name: string;
  description: string;
  /** Base endpoint URL. */
  endpointUrl: string;
  /** Default API protocol. */
  apiType: 'messages' | 'chat-completions';
  /** Suffix used in ${input:...} placeholder, e.g. copilot-provider-bridge.zai.apiKey. */
  secretInput: string;
  /** Custom authentication headers (e.g. Authorization: Bearer ${apiKey}). */
  requestHeaders?: Record<string, string>;
  models: ProviderModel[];
}

/** Verified provider catalog. Order determines QuickPick display order. */
export const PROVIDERS: Provider[] = [
  {
    id: 'zai',
    name: 'Z.ai GLM Coding Plan',
    description: 'Z.ai GLM-5.4 (1M, Vision) / GLM-5.3 Flash (1M, Vision) / GLM-4.7 / GLM-5V-Turbo via Coding Plan endpoints.',
    endpointUrl: 'https://api.z.ai/api/anthropic/v1/messages',
    apiType: 'messages',
    secretInput: 'copilot-provider-bridge.zai.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'glm-5.4',
        name: 'GLM 5.4 (1M, Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 131_072,
        maxInputTokens: 868_928,
        thinking: true,
        // Z.ai reasoning_effort is supported on GLM-5.4 with only low, high, max (no medium)
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'glm-5.3-flash',
        name: 'GLM 5.3 Flash (1M, Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 131_072,
        maxInputTokens: 868_928,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'glm-4.7',
        name: 'GLM 4.7',
        toolCalling: true,
        vision: false,
        contextWindow: 202_752,
        maxOutputTokens: 65_535,
        maxInputTokens: 137_217,
        // GLM-4.7 uses forced thinking by default but does not support reasoning_effort controls
        thinking: true,
      },
      {
        id: 'glm-5v-turbo',
        name: 'GLM 5V Turbo (Vision)',
        toolCalling: true,
        vision: true,
        url: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
        apiType: 'chat-completions',
        contextWindow: 202_752,
        maxOutputTokens: 131_072,
        maxInputTokens: 71_680,
        thinking: true,
      },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: 'DeepSeek V4 Pro / Flash (1M, 384K Out).',
    endpointUrl: 'https://api.deepseek.com/anthropic/v1/messages',
    apiType: 'messages',
    secretInput: 'copilot-provider-bridge.deepseek.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'deepseek-v4-pro',
        name: 'DeepSeek V4 Pro (1M, 384K Out)',
        toolCalling: true,
        vision: false,
        contextWindow: 1_048_576,
        maxOutputTokens: 393_216,
        maxInputTokens: 655_360,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'deepseek-flash',
        name: 'DeepSeek Flash (1M, 384K Out)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 393_216,
        maxInputTokens: 655_360,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
    ],
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    description: 'MiniMax M4 / M3.1 Flash / DeepSeek Flash via MiniMax Anthropic endpoint.',
    endpointUrl: 'https://api.minimax.io/anthropic/v1/messages',
    apiType: 'messages',
    secretInput: 'copilot-provider-bridge.minimax.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        // Bare id on purpose: MiniMax's Anthropic endpoint silently answers with MiniMax-M3
        // for any id it does not recognize (including suffixed variants), so a wrong id
        // fails as a stale model rather than an error.
        // Both MiniMax models deliberately use a 512K client context window although the
        // models support 1M: MiniMax recommends 512K for cost (about 20% lower charges, no
        // measurable quality loss; platform.minimax.io/docs/m-plan/codex#context-window-512k).
        // Output is capped at 128K to match MiniMax's own OpenCode M-Plan setup
        // (platform.minimax.io/docs/m-plan/opencode).
        id: 'MiniMax-M4',
        name: 'MiniMax M4 (512K Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 524_288,
        maxOutputTokens: 131_072,
        maxInputTokens: 393_216,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high', 'xhigh', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'MiniMax-M3.1-Flash',
        name: 'MiniMax M3.1 Flash (512K Vision)',
        toolCalling: true,
        vision: true,
        // Same 512K client window as M4; output shrinks from 512K so the prompt keeps 384K.
        contextWindow: 524_288,
        maxOutputTokens: 131_072,
        maxInputTokens: 393_216,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high', 'xhigh', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'DeepSeek-Flash',
        name: 'DeepSeek Flash (MiniMax Plan, 1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 393_216,
        maxInputTokens: 606_784,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high', 'xhigh', 'max'],
        reasoningEffortFormat: 'messages',
      },
    ],
  },
  {
    id: 'kimi',
    name: 'Kimi Code Plan',
    description: 'Kimi K3.1 Pro, K3.2 Flash and Kimi for Coding via Kimi Code.',
    endpointUrl: 'https://api.kimi.com/coding/v1/messages',
    apiType: 'messages',
    secretInput: 'copilot-provider-bridge.kimi.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'k3.1-pro',
        name: 'Kimi K3.1 Pro (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        maxInputTokens: 917_504,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'k3.2-flash',
        name: 'Kimi K3.2 Flash (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        maxInputTokens: 917_504,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'k3.1-pro-highspeed',
        name: 'Kimi K3.1 Pro Highspeed (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        maxInputTokens: 917_504,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'kimi-for-coding',
        name: 'Kimi K2.8 Preview (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 32_768,
        maxInputTokens: 1_015_808,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'max'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'kimi-for-coding-highspeed',
        name: 'Kimi for Coding Highspeed (256K Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 262_144,
        maxOutputTokens: 32_768,
        maxInputTokens: 229_376,
        thinking: true,
      },
    ],
  },
  {
    id: 'qwen',
    name: 'Qwen Token Plan',
    description: 'Qwen 4 and Qwen 3.8 via Alibaba Cloud Token Plan.',
    endpointUrl: 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages',
    apiType: 'messages',
    secretInput: 'copilot-provider-bridge.qwen.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'qwen4-max',
        name: 'Qwen 4 Max (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 262_144,
        maxInputTokens: 737_856,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'xhigh'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'qwen4-35b-a3b',
        name: 'Qwen 4 35B A3B (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 262_144,
        maxInputTokens: 737_856,
        thinking: true,
        supportsReasoningEffort: ['low', 'high', 'xhigh'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'qwen3.8-max',
        name: 'Qwen 3.8 Max (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 131_072,
        maxInputTokens: 868_928,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'qwen3.8-flash',
        name: 'Qwen 3.8 Flash (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 131_072,
        maxInputTokens: 868_928,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'messages',
      },
      {
        id: 'qwen3.6-flash',
        name: 'Qwen 3.6 Flash (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 65_536,
        maxInputTokens: 934_464,
        thinking: true,
      },
    ],
  },
  /*
  // Google Gemini (Disabled for now - requires active Google AI Studio billing quota for Gemini 3 generation)
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Gemini 3.7 / 2.5 Pro & Flash via Google AI Studio API (requires active project quota).',
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiType: 'chat-completions',
    secretInput: 'copilot-provider-bridge.gemini.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'gemini-2.5-flash',
        name: 'Gemini 2.5 Flash (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-3.7-flash',
        name: 'Gemini 3.7 Flash (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-3.5-flash-lite',
        name: 'Gemini 3.5 Flash-Lite (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-3.1-pro-preview',
        name: 'Gemini 3.1 Pro Preview (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-2.5-pro',
        name: 'Gemini 2.5 Pro (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-flash-latest',
        name: 'Gemini Flash Latest (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-pro-latest',
        name: 'Gemini Pro Latest (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'gemini-flash-lite-latest',
        name: 'Gemini Flash-Lite Latest (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
    ],
  },
  */
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: 'OpenRouter Free, Auto and Auto Code routers.',
    endpointUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiType: 'chat-completions',
    secretInput: 'copilot-provider-bridge.openrouter.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
      'HTTP-Referer': 'https://github.com/thejjw/copilot-provider-bridge',
      'X-Title': 'Copilot Provider Bridge',
    },
    models: [
      {
        id: 'openrouter/free',
        name: 'OpenRouter Free (Zero-Cost Router)',
        toolCalling: true,
        vision: true,
        contextWindow: 200_000,
        maxOutputTokens: 16_384,
        maxInputTokens: 183_616,
      },
      {
        id: 'openrouter/auto',
        name: 'OpenRouter Auto (Intelligent Router)',
        toolCalling: true,
        vision: true,
        contextWindow: 2_000_000,
        maxOutputTokens: 65_536,
        maxInputTokens: 1_934_464,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'openrouter/auto-code',
        name: 'OpenRouter Auto Code',
        toolCalling: true,
        vision: true,
        contextWindow: 2_000_000,
        maxOutputTokens: 65_536,
        maxInputTokens: 1_934_464,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
    ],
  },
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    description: 'NVIDIA NIM endpoints for Nemotron, Laguna, Inkling, Kimi, GLM and MiniMax.',
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiType: 'chat-completions',
    secretInput: 'copilot-provider-bridge.nvidia.apiKey',
    requestHeaders: {
      Authorization: 'Bearer ${apiKey}',
    },
    models: [
      {
        id: 'moonshotai/kimi-k3.1-pro',
        name: 'Kimi K3.1 Pro (NVIDIA NIM, 1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 65_536,
        maxInputTokens: 983_040,
        thinking: true,
      },
      {
        id: 'z-ai/glm-5.3-flash',
        name: 'GLM 5.3 Flash (NVIDIA NIM, 1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_000_000,
        maxOutputTokens: 131_072,
        maxInputTokens: 868_928,
        thinking: true,
      },
      {
        id: 'thinkingmachines/inkling-2-small',
        name: 'Inkling 2 Small (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        maxInputTokens: 917_504,
        thinking: true,
      },
      {
        id: 'poolside/laguna-xs-2.1',
        name: 'Laguna XS 2.1 (Coding)',
        toolCalling: true,
        vision: false,
        contextWindow: 262_144,
        maxOutputTokens: 16_384,
        maxInputTokens: 245_760,
      },
      {
        id: 'minimaxai/minimax-m3.1-flash',
        name: 'MiniMax M3.1 Flash (NVIDIA NIM, 256K Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 262_144,
        maxOutputTokens: 65_536,
        maxInputTokens: 196_608,
        thinking: true,
        supportsReasoningEffort: ['low', 'medium', 'high'],
        reasoningEffortFormat: 'chat-completions',
      },
      {
        id: 'nvidia/nemotron-3-ultra-550b-a55b',
        name: 'Nemotron 3 Ultra 550B (1M)',
        toolCalling: true,
        vision: false,
        contextWindow: 1_000_000,
        maxOutputTokens: 32_768,
        maxInputTokens: 967_232,
        thinking: true,
      },
      {
        id: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        name: 'Nemotron 3.5 Super VL 120B (1M Vision)',
        toolCalling: true,
        vision: true,
        contextWindow: 1_048_576,
        maxOutputTokens: 131_072,
        maxInputTokens: 917_504,
        thinking: true,
      },
    ],
  },
];
