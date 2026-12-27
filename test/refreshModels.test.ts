import { beforeEach, expect, it, vi } from 'vitest';
import { readConfig, writeConfig, providerToConfig } from '../src/config';
import { PROVIDERS } from '../src/providers';
import { registerModelRefreshNotice } from '../src/commands/refreshModels';

const { onDidChange, showInformationMessage } = vi.hoisted(() => ({
  onDidChange: vi.fn(),
  showInformationMessage: vi.fn(),
}));
vi.mock('vscode', () => ({
  window: { showInformationMessage },
  workspace: { textDocuments: [] },
  Uri: { file: (file: string) => file },
  env: { appName: 'Visual Studio Code' },
}));
vi.mock('../src/catalog/store', async () => ({
  catalogStore: { onDidChange, get: () => ({ providers: PROVIDERS }) },
}));
vi.mock('../src/config', async (importOriginal) => ({
  ...await importOriginal<typeof import('../src/config')>(),
  readConfig: vi.fn(),
  writeConfig: vi.fn(),
  userConfigPath: () => 'chatLanguageModels.json',
}));

beforeEach(() => {
  vi.resetAllMocks();
  registerModelRefreshNotice();
});

it('refreshes all stale groups in one write using the config read after acceptance', async () => {
  const [first, second] = PROVIDERS.slice(0, 2).map((p) => providerToConfig(p, p.models, 'test-key'));
  const stale = [{ ...first, models: [] }, { ...second, models: [] }];
  const unrelated = { ...first, name: 'Other endpoint', apiKey: 'other-key' };
  vi.mocked(readConfig).mockResolvedValueOnce(stale).mockResolvedValueOnce([...stale, unrelated]);
  showInformationMessage.mockResolvedValueOnce('Refresh All');

  await onDidChange.mock.calls[0][0]();

  expect(writeConfig).toHaveBeenCalledExactlyOnceWith([first, second, unrelated]);
});

it('migrates inline credentials without changing a same-name vault-backed endpoint', async () => {
  const [provider] = PROVIDERS;
  const current = providerToConfig(provider, provider.models, 'test-key');
  const legacy = { ...current, models: current.models.map((m) => ({
    ...m, requestHeaders: { Authorization: 'Bearer test-key' },
  })) };
  const foreign = { ...legacy, apiKey: '${input:chat.lm.secret.other}' };
  vi.mocked(readConfig).mockResolvedValue([foreign, legacy]);
  showInformationMessage.mockResolvedValueOnce('Refresh All');

  await onDidChange.mock.calls[0][0]();

  expect(writeConfig).toHaveBeenCalledExactlyOnceWith([foreign, current]);
  expect(current.models[0].requestHeaders?.Authorization).toBe('Bearer ${apiKey}');
});
it('does not write when dismissed or repeat the same offer on reload', async () => {
  const [provider] = PROVIDERS;
  vi.mocked(readConfig).mockResolvedValue([providerToConfig(provider, [])]);
  const check = onDidChange.mock.calls[0][0];
  await check();
  await check();
  expect(showInformationMessage).toHaveBeenCalledTimes(1);
  expect(writeConfig).not.toHaveBeenCalled();
});
