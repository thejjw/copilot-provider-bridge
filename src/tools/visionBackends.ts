// Bundled vision-agent backend catalog (pure data, no vscode/store imports so
// the catalog defaults layer can import it without module cycles).

import type { ProviderId } from '../providers';

export interface VisionBackendOption {
  id: string;
  name: string;
  providerId: ProviderId;
  description: string;
  model: string;
  endpointUrl: string;
  apiType: 'openai' | 'anthropic';
}

export const VISION_BACKENDS: VisionBackendOption[] = [
  {
    id: 'glm-4.6v',
    name: 'GLM-4.6V (Z.ai Vision)',
    providerId: 'zai',
    description: 'Z.ai internal vision model for diagram understanding and OCR.',
    model: 'glm-4.6v',
    endpointUrl: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
    apiType: 'openai',
  },
  {
    id: 'glm-5v-turbo',
    name: 'GLM-5V-Turbo (Z.ai Multimodal)',
    providerId: 'zai',
    description: 'Z.ai frontier multimodal coding model.',
    model: 'glm-5v-turbo',
    endpointUrl: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
    apiType: 'openai',
  },
  {
    id: 'glm-5.3-flash',
    name: 'GLM-5.3-Flash (Z.ai Multimodal)',
    providerId: 'zai',
    description: 'Z.ai frontier native multimodal hybrid model with 1M context.',
    model: 'glm-5.3-flash',
    endpointUrl: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
    apiType: 'openai',
  },
  /*
  // Google Gemini (Disabled for now)
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash (Google High-Speed Vision)',
    providerId: 'gemini',
    description: 'Google high-speed multimodal model with 1M context.',
    model: 'gemini-2.5-flash',
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiType: 'openai',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash (Google Multimodal)',
    providerId: 'gemini',
    description: 'Google latest flagship fast multimodal model.',
    model: 'gemini-3.7-flash',
    endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    apiType: 'openai',
  },
  */
  {
    id: 'deepseek-flash',
    name: 'DeepSeek Flash',
    providerId: 'deepseek',
    description: 'DeepSeek multimodal model with 1M context.',
    model: 'deepseek-flash',
    endpointUrl: 'https://api.deepseek.com/anthropic/v1/messages',
    apiType: 'anthropic',
  },
  {
    // The backend id stays 'minimax-m3' because it is persisted in the user's saved vision
    // model preference; renaming it would silently un-pin their choice.
    id: 'minimax-m3',
    name: 'MiniMax M3.1 Flash (MiniMax Vision)',
    providerId: 'minimax',
    description: 'MiniMax M3.1 Flash multimodal model with 1M context.',
    model: 'MiniMax-M3.1-Flash',
    endpointUrl: 'https://api.minimax.io/v1/chat/completions',
    apiType: 'openai',
  },
  {
    // The backend id stays 'kimi-k3' because it is persisted in the user's saved vision
    // model preference; renaming it would silently un-pin their choice.
    id: 'kimi-k3',
    name: 'Kimi K3.1 Pro (Moonshot Vision)',
    providerId: 'kimi',
    description: 'Kimi K3.1 Pro multimodal model with 1M context.',
    model: 'k3.1-pro',
    endpointUrl: 'https://api.kimi.com/coding/v1/messages',
    apiType: 'anthropic',
  },
  {
    // Keep saved selection IDs stable when the upstream model changes.
    id: 'qwen3.8-max',
    name: 'Qwen 4 Max (Alibaba Vision)',
    providerId: 'qwen',
    description: 'Qwen 4 Max multimodal model.',
    model: 'qwen4-max',
    endpointUrl: 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages',
    apiType: 'anthropic',
  },
  {
    id: 'meta/muse-glimmer-30b',
    name: 'Kimi K3.1 Pro (NVIDIA NIM Vision)',
    providerId: 'nvidia',
    description: 'Moonshot Kimi K3.1 Pro on NVIDIA NIM.',
    model: 'moonshotai/kimi-k3.1-pro',
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiType: 'openai',
  },
  {
    id: 'thinkingmachines/inkling',
    name: 'Inkling 2 Small (NVIDIA NIM Vision & Reasoning)',
    providerId: 'nvidia',
    description: 'Thinking Machines Inkling 2 Small on NVIDIA NIM.',
    model: 'thinkingmachines/inkling-2-small',
    endpointUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiType: 'openai',
  },
];
