import { isDeepStrictEqual } from 'node:util';
import * as vscode from 'vscode';
import { catalogStore } from '../catalog/store';
import { EXTENSION_MARKER, modelToConfig, readConfig, userConfigPath, writeConfig } from '../config';
import { Logger } from '../utils/logger';

async function planRefresh() {
  const groups = await readConfig();
  const providers = catalogStore.get().providers;
  const changed: string[] = [];
  const updated = groups.map((group) => {
    if (group?.vendor !== 'customendpoint') return group;

    // Placeholder keys identify legacy groups even when a catalog entry is renamed.
    const key = typeof group.apiKey === 'string' ? group.apiKey : undefined;
    const provider = key?.includes(EXTENSION_MARKER)
      ? providers.find((p) => key.includes(`${EXTENSION_MARKER}${p.id}.`))
      : providers.find((p) => p.name === group.name);
    if (!provider) return group;

    const apiKey = key?.startsWith('${') ? undefined : key;
    const models = provider.models.map((model) => modelToConfig(provider, model, apiKey));
    if (group.apiType === provider.apiType && isDeepStrictEqual(group.models, models)) return group;

    changed.push(group.name);
    return { ...group, apiType: provider.apiType, models };
  });
  return { changed, updated };
}

/** Offer one bulk refresh at startup and after successful catalog reloads. */
export function registerModelRefreshNotice(): vscode.Disposable {
  let pending = false;
  let lastOffered: string | undefined;
  return catalogStore.onDidChange(async () => {
    if (pending) return;
    pending = true;
    let applying = false;
    try {
      const { changed } = await planRefresh();
      if (!changed.length) {
        lastOffered = undefined;
        return;
      }
      const offer = JSON.stringify([catalogStore.get().providers, changed]);
      if (offer === lastOffered) return;
      lastOffered = offer;

      const action = 'Refresh All';
      const choice = await vscode.window.showInformationMessage(
        `Copilot Provider Bridge: Saved models differ from the catalog for ${changed.join(', ')}. Refresh All replaces their saved model selections with the current catalog lists.`,
        action
      );
      if (choice !== action) return;

      applying = true;
      // Do not write a snapshot taken before the user clicked the notification.
      const latest = await planRefresh();
      if (!latest.changed.length) return;
      const configUri = vscode.Uri.file(userConfigPath()).toString();
      if (vscode.workspace.textDocuments.some((doc) => doc.isDirty && doc.uri.toString() === configUri)) {
        lastOffered = undefined;
        void vscode.window.showWarningMessage(
          'Copilot Provider Bridge: Save or discard your edits to chatLanguageModels.json, then run Reload Provider Catalog to retry.'
        );
        return;
      }
      await writeConfig(latest.updated);
      void vscode.window.showInformationMessage(`Copilot Provider Bridge: Refreshed models for ${latest.changed.join(', ')}.`);
    } catch (err) {
      lastOffered = undefined;
      Logger.warn('Could not refresh saved Copilot models', err);
      if (applying) void vscode.window.showErrorMessage('Copilot Provider Bridge: Could not refresh saved models. See the Output panel for details.');
    } finally {
      pending = false;
    }
  });
}
