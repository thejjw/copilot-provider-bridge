// Read/write chatLanguageModels.json. Lives at <user-data-dir>/User/chatLanguageModels.json
// for user-scoped BYOK (the location Custom Endpoint writes to without a GitHub sign-in).

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { EXTENSION_MARKER, NVIDIA_NIM, type Provider, type ProviderId, type ProviderModel } from './providers';
import { Logger } from './utils/logger';
import { catalogStore } from './catalog/store';

/** A single model entry inside a provider's `models` array. */
export interface ConfigModel {
  id: string;
  name: string;
  url: string;
  apiType: 'messages' | 'chat-completions';
  toolCalling: boolean;
  vision: boolean;
  maxInputTokens: number;
  maxOutputTokens: number;
  thinking?: boolean;
  supportsReasoningEffort?: string[];
  reasoningEffortFormat?: 'messages' | 'chat-completions' | 'responses';
  /** VS Code substitutes the group key into header templates at request time. */
  requestHeaders?: Record<string, string>;
}

/** A provider group entry at the top of the chatLanguageModels.json array. */
export interface ConfigGroup {
  name: string;
  vendor: 'customendpoint';
  apiType: 'messages' | 'chat-completions';
  apiKey: string; // Real key or `${input:<name>}` placeholder
  models: ConfigModel[];
}

/** Top-level shape of chatLanguageModels.json. */
export type ConfigFile = ConfigGroup[];

// Marker we use to recognize groups we wrote. Defined in providers.ts (pure module);
// re-exported here for the existing config-layer consumers.
export { EXTENSION_MARKER };
// Path helpers moved to utils/userPaths.ts (shared with the catalog store).
import { userConfigPath } from './utils/userPaths';
export { userConfigPath };

/** Read the current config file safely. Strips UTF-8 BOM, returns [] if absent or empty, rethrows syntax errors. */
export async function readConfig(): Promise<ConfigFile> {
  const file = userConfigPath();
  try {
    const raw = await fs.readFile(file, 'utf8');
    const clean = raw.replace(/^\uFEFF/, '').trim();
    if (!clean) return [];
    const parsed = JSON.parse(clean) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as ConfigFile;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    Logger.error(`Failed to parse ${file}: ${(err as Error).message}`);
    throw err;
  }
}

/** Atomically write the config file. Creates parent dir if missing. */
export async function writeConfig(cfg: ConfigFile): Promise<void> {
  const file = userConfigPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  await fs.rename(tmp, file);
}

/** Build a ConfigModel entry for one provider model. */
export function modelToConfig(p: Provider, m: ProviderModel): ConfigModel {
  const model: ConfigModel = {
    id: m.id,
    name: m.name,
    url: m.url ?? p.endpointUrl,
    apiType: m.apiType ?? p.apiType,
    toolCalling: m.toolCalling,
    vision: m.vision,
    maxInputTokens: m.maxInputTokens,
    maxOutputTokens: m.maxOutputTokens,
  };
  if (m.thinking !== undefined) {
    model.thinking = m.thinking;
  }
  if (m.supportsReasoningEffort && m.supportsReasoningEffort.length > 0) {
    model.supportsReasoningEffort = m.supportsReasoningEffort;
  }
  if (m.reasoningEffortFormat) {
    model.reasoningEffortFormat = m.reasoningEffortFormat;
  }
  const rawHeaders = m.requestHeaders ?? p.requestHeaders;
  if (rawHeaders && Object.keys(rawHeaders).length > 0) {
    // Direct Agent Host routes recognize auth templates, not embedded credentials.
    model.requestHeaders = rawHeaders;
  }
  return model;
}

/** Build a full ConfigGroup for one provider. */
export function providerToConfig(p: Provider, models: ProviderModel[], apiKey?: string): ConfigGroup {
  return {
    name: p.name,
    vendor: 'customendpoint',
    apiType: p.apiType,
    apiKey: apiKey ?? `\${input:${p.secretInput}}`,
    models: models.map((m) => modelToConfig(p, m)),
  };
}

/** Ignore other vendors and discovered groups without an explicit model list. */
export function bridgeProvider(group: ConfigGroup): Provider | undefined {
  if (group?.vendor !== 'customendpoint' || typeof group.apiKey !== 'string' || !Array.isArray(group.models)) return;
  const providers = catalogStore.get().providers;
  if (group.apiKey.startsWith('${input:' + EXTENSION_MARKER)) {
    return providers.find((p) => group.apiKey === '${input:' + EXTENSION_MARKER + p.id + '.apiKey}');
  }
  // VS Code's own vault references belong to user-managed endpoints.
  if (group.apiKey.startsWith('${')) return;
  return providers.find((p) => p.name === group.name && group.models.every((m) =>
    m.url === p.endpointUrl || p.models.some((model) => model.url && model.url === m.url)));
}

/** Find the index of the group we previously wrote for `providerId`, or -1. */
export function findGroupIndex(cfg: ConfigFile, providerId: ProviderId): number {
  return cfg.findIndex((group) => bridgeProvider(group)?.id === providerId);
}

/** Keep previously installed NIM groups removable without refreshing or probing them. */
export function isManagedGroup(group: ConfigGroup): boolean {
  if (bridgeProvider(group)) return true;
  return group?.vendor === 'customendpoint' && Array.isArray(group.models) && typeof group.apiKey === 'string' &&
    (group.apiKey === '${input:' + NVIDIA_NIM.secretInput + '}' ||
      (!group.apiKey.startsWith('${') && group.name === NVIDIA_NIM.name && group.models.length > 0 &&
        group.models.every((m) => m.url === NVIDIA_NIM.endpointUrl)));
}

/** Returns true if any group in the file was written by this extension. */
export function hasAnyBridgeGroup(cfg: ConfigFile): boolean {
  return cfg.some(isManagedGroup);
}
