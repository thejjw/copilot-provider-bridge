# Copilot Provider Bridge

Enables **VS Code Copilot AI features** for users via existing third-party AI coding plans and LLM subscriptions — without requiring a GitHub Copilot subscription. Builds on VS Code 1.122's stable **Custom Endpoint** BYOK provider (OpenAI Chat Completions / Anthropic Messages) and native Model Context Protocol (MCP) support.

## What it does

1. **Quick Setup Wizard**: On first install (or via Command Palette), guides you through selecting your coding plans and companion MCP tools in one streamlined flow.
2. **Language Models**: Wires Anthropic-Messages and OpenAI-compatible coding plans into VS Code Copilot Chat's model picker via `%APPDATA%\Code\User\chatLanguageModels.json` (Windows) / `~/.config/Code/User/chatLanguageModels.json` (Linux) / `~/Library/Application Support/Code/User/chatLanguageModels.json` (macOS).
3. **Built-in Vision Agent Tool**: Allows pure text-only models (like `GLM-4.7` and `DeepSeek V4 Pro`) to automatically delegate screenshot, UI mockup, and diagram inspection to any configured multimodal backend (`GLM-4.6V`, `GLM-5V-Turbo`, `MiniMax M3.1 Flash`, `Kimi K3.1 Pro`, `Qwen 4 Max`).
4. **Companion MCP Tools**: Registers verified MCP tool presets (`web-search-prime`, `web-reader`, `zread`, `zai-mcp-server`, `minimax-mcp`) through VS Code's `lm.registerMcpServerDefinitionProvider` API. Keys are resolved from SecretStorage at registration time, so the same tools are available in Copilot chat **and** Copilot agent sessions - no `mcp.json` edits and no `${input:...}` prompts.
5. **Status Bar Quota Indicator & Rich Dashboard Tooltip**:
   - **Status Bar**: Renders bundled offline **Datatype pie chart icons** with exact 1% granularity (`$(copilot-provider-bridge-p<pct>) <pct>%`) for percentage plans (Z.ai, Kimi) or exact balance (e.g. `¥123.45`) for currency models. The badge shows only the provider you **explicitly select** — VS Code exposes no API to detect which chat model is active, so there is deliberately no auto-select guessing. When no provider is selected, a neutral placeholder is shown and the hover tooltip still lists all configured plans.
   - **Hover Dashboard Tooltip**: Live Markdown dashboard with dynamic high-resolution SVG progress meters, multi-window reset countdowns (5-hour rolling window + weekly membership allowance), and clickable action triggers (`[🔄 Refresh]`, `[📌 Select / Clear]`, `[🔑 Configure Keys]`, `[🩺 Diagnostics]`).
6. **Diagnostics & Factory Reset**: Built-in connectivity testing command and a 1-click factory reset command (`Copilot Provider Bridge: Reset All Configuration & Clear Secrets`) to wipe extension secrets, reset global state, and purge bridge model/MCP configurations safely.

## Providers & Supported Models

| Provider | Plan Type | Protocol | Endpoint | Models | Context Window | Max Output | Thinking? | Vision? |
|---|---|---|---|---|---|---|---|---|
| **Z.ai GLM** | Coding Plan (Sub) | Anthropic | `https://api.z.ai/api/anthropic/v1/messages` | `glm-5.4` | 1,000,000 (1M) | 131,072 (128K) | `low`, `high`, `max` | Yes |
| **Z.ai GLM** | Coding Plan (Sub) | Anthropic | `https://api.z.ai/api/anthropic/v1/messages` | `glm-5.3-flash` | 1,000,000 (1M) | 131,072 (128K) | `low`, `high`, `max` | Yes |
| **Z.ai GLM** | Coding Plan (Sub) | Anthropic | `https://api.z.ai/api/anthropic/v1/messages` | `glm-4.7` | 202,752 (~200K) | 65,535 (64K) | Forced Thinking | No |
| **Z.ai GLM** | Coding Plan (Sub) | OpenAI | `https://api.z.ai/api/coding/paas/v4/chat/completions` | `glm-5v-turbo` | 202,752 (~200K) | 131,072 (128K) | Dynamic Thinking | Yes |
| **DeepSeek** | Top-up / Payg | Anthropic | `https://api.deepseek.com/anthropic/v1/messages` | `deepseek-v4-pro`, `deepseek-flash` | 1,048,576 (1M) | 393,216 (384K) | `low`, `high`, `max` | Yes (`deepseek-flash`) |
| **MiniMax** | Token Plan (Sub) | Anthropic | `https://api.minimax.io/anthropic/v1/messages` | `MiniMax-M4`, `MiniMax-M3.1-Flash` | 524,288 (512K)\* | 131,072 (128K) | low, medium, high, xhigh, max | Yes |
| **MiniMax** | Token Plan (Sub) | Anthropic | `https://api.minimax.io/anthropic/v1/messages` | `DeepSeek-Flash` | 1,000,000 | 393,216 | low, medium, high, xhigh, max | Yes |
| **Kimi** | Code Plan (Sub) | Anthropic | `https://api.kimi.com/coding/v1/messages` | `k3.1-pro`, `k3.2-flash`, `k3.1-pro-highspeed` | 1,048,576 | 131,072 | low, high, max | Yes |
| **Kimi** | Code Plan (Sub) | Anthropic | `https://api.kimi.com/coding/v1/messages` | `kimi-for-coding` | 1,048,576 | 32,768 | low, high, max | Yes |
| **Kimi** | Code Plan (Sub) | Anthropic | `https://api.kimi.com/coding/v1/messages` | `kimi-for-coding-highspeed` | 262,144 | 32,768 | Forced Thinking | Yes |
| **Qwen Token Plan** | Token Plan (Sub) | Anthropic | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages` | `qwen4-max`, `qwen4-35b-a3b` | 1,000,000 | 262,144 | low, high, xhigh | Yes |
| **Qwen Token Plan** | Token Plan (Sub) | Anthropic | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages` | `qwen3.8-max` | 1,000,000 (1M) | 131,072 (128K) | `low`, `medium`, `high` | Yes |
| **Qwen Token Plan** | Token Plan (Sub) | Anthropic | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages` | `qwen3.8-flash` | 1,000,000 (1M) | 131,072 (128K) | `low`, `medium`, `high` | Yes |
| **Qwen Token Plan** | Token Plan (Sub) | Anthropic | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1/messages` | `qwen3.6-flash` | 1,000,000 | 65,536 | Yes | Yes |
| **Google Gemini** | Free tier / Payg (opt-in) | OpenAI | `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` | `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-helium` | 1,048,576 | 65,536 | Yes | Yes |
| **OpenRouter** | Router / Payg / Free | OpenAI | `https://openrouter.ai/api/v1/chat/completions` | `openrouter/free` (Zero-cost), `openrouter/auto`, `openrouter/auto-code` | 200K–2M | 16K–64K | `low`, `medium`, `high` (auto) | Yes |
| ~~**NVIDIA NIM**~~ | ~~API Plan / Payg~~ | ~~OpenAI~~ | ~~`https://integrate.api.nvidia.com/v1/chat/completions`~~ | ~~`moonshotai/kimi-k3.1-pro`, `z-ai/glm-5.3-flash`, `thinkingmachines/inkling-2-small`, `poolside/laguna-xs-2.1`, `minimaxai/minimax-m3.1-flash`, `nvidia/nemotron-3-ultra-550b-a55b`, `nvidia/nemotron-3.5-super-vl-120b-a12b`~~ | ~~256K–1M~~ | ~~16K–128K~~ | ~~Model dependent~~ | ~~All except Laguna and Ultra~~ |

**NVIDIA NIM is disabled by default.** The default model timed out, and another took longer than Quick Setup’s six-second limit. Existing groups and custom catalogs are unchanged. Use **Remove Model** to remove a saved group. To opt in, select `nvidia` in **Check for Updated Models (models.dev)**, import the models you want, then run **Add Model**. See the [live NVIDIA catalog](https://integrate.api.nvidia.com/v1/models).

\* MiniMax models support 1M tokens; the bundled catalog uses MiniMax's recommended 512K client window, which [MiniMax measured](https://platform.minimax.io/docs/m-plan/codex#context-window-512k) at about 20% lower charges with no clear quality difference. Raise `contextWindow` in a custom catalog file if a task needs the full 1M.

Token limits are client budgets. Access depends on the subscription tier, especially for [Kimi Highspeed and 1M context](https://www.kimi.com/code/docs/en/kimi-code/models). Check [MiniMax](https://platform.minimax.io/docs/m-plan/faq) and [Qwen Token Plan](https://www.alibabacloud.com/help/en/model-studio/token-plan-product-updates) for availability.

### Have a Gemini API key?

[Google lists free-tier input and output](https://ai.google.dev/gemini-api/docs/pricing) for `gemini-4-hydrogen` (coding and agent tasks), `gemini-helium` (general reasoning) and `gemini-3.5-flash-lite` (quick, lightweight tasks).[^gemini-limits] Check your [project’s billing tier](https://aistudio.google.com/api-keys) and [model quotas](https://aistudio.google.com/rate-limit) first. A zero prepaid balance does not rule out postpaid charges. Google may use free-tier prompts and responses to improve its products.

In **Quick Setup**, check **Google Gemini** (unchecked by default). Enter your Google AI Studio key or press Enter to use a detected `GEMINI_API_KEY`. Setup tests Flash-Lite and adds all three models. To choose a subset, use **Add Model** instead. If your custom catalog replaces the `providers` list, [migrate your catalog](#editable-provider-catalog) to include Gemini.

### New model not showing in Copilot?

The provider catalog lists models **available to add**. The Copilot picker shows the models already saved in `chatLanguageModels.json`. Updating the extension or editing the catalog does not silently rewrite that file.

On startup and after a catalog reload, the bridge checks existing provider groups against the effective catalog. If they differ, VS Code shows a notification with **Refresh All**. Click it to replace the model lists for all outdated bridge groups in one write. This adds current models, removes old entries, and updates model metadata without re-entering API keys or changing unrelated groups. It also replaces any hand-picked model subset in those groups. Dismiss the notification to keep your selections, or use **Copilot Provider Bridge: Add Model** to choose models for just one provider.

If a new model is missing from the effective catalog itself, check your `copilot-provider-bridge.jsonc` override. Use **Migrate Provider Catalog to Latest Defaults** to compare and port the catalog changes first; **Refresh All** uses the effective catalog, not the bundled defaults alone.

## Vision Agent Backends (Automatic Image Delegation)

When using a text-only model (like `GLM-4.7` or `DeepSeek V4 Pro`), the built-in **Vision Agent Tool** (`provider_bridge_analyze_visual`) delegates image analysis to any of the following multimodal backends:

| Backend Model | Provider | Type | Description |
|---|---|---|---|
| **GLM-4.6V** | Z.ai | OpenAI Chat | Dedicated OCR and diagram analysis model |
| **GLM-5V-Turbo** | Z.ai | OpenAI Chat | Frontier multimodal coding foundation model |
| **GLM-5.3-Flash** | Z.ai | OpenAI Chat | Frontier native multimodal hybrid model with 1M context |
| **DeepSeek Flash** | DeepSeek | Anthropic Messages | Native multimodal coding model with 1M context |
| **MiniMax M3.1 Flash** | MiniMax | OpenAI Chat | 1M context multimodal model |
| **Kimi K3.1 Pro** | Moonshot | Anthropic Messages | 1M context multimodal model |
| **Qwen 4 Max** | Alibaba | Anthropic Messages | Flagship multimodal model |
| ~~**Kimi K3.1 Pro**~~ | ~~NVIDIA / Moonshot~~ | ~~OpenAI Chat~~ | ~~1M vision model on NVIDIA NIM~~ |
| ~~**Inkling 2 Small**~~ | ~~NVIDIA / TM~~ | ~~OpenAI Chat~~ | ~~Vision and reasoning model on NVIDIA NIM~~ |

Switch your preferred vision model at any time with **`Copilot Provider Bridge: Select Vision Agent Model`**.

## Companion MCP Tool Presets (Grouped by Provider)

| Provider | Tool Preset | Type | Endpoint / Command | Capability |
|---|---|---|---|---|
| **Z.ai** | **Web Search Prime** | HTTP SSE | `https://api.z.ai/api/mcp/web_search_prime/mcp` | Real-time web search for all models |
| **Z.ai** | **Web Reader** | HTTP SSE | `https://api.z.ai/api/mcp/web_reader/mcp` | URL-to-markdown and web page reading |
| **Z.ai** | **zread** | HTTP SSE | `https://api.z.ai/api/mcp/zread/mcp` | GitHub documentation & repo search |
| **Z.ai** | **Z.ai MCP Server** | stdio (npx) | `@z_ai/mcp-server` | Diagram understanding & OCR analysis |
| **MiniMax** | **MiniMax MCP** | stdio (uvx) | `minimax-coding-plan-mcp` | MiniMax search & image processing |

## Tool-Calling, Web Search & Vision Input Behavior

Copilot Provider Bridge configures models for VS Code's native BYOK engine (`chatLanguageModels.json`) and registers MCP servers through the extension API. VS Code communicates directly with your providers without proxying. Tool execution and multimodal routing follow standard VS Code Copilot rules:

### 1. Web Search & Fetching
- **Built-in VS Code Web Tools (`#web`)**:
  - All capable models in the catalog are configured with `"toolCalling": true`, enabling VS Code Copilot Chat's tool integration.
  - When the built-in Web Search / Fetch tool is enabled in VS Code's **Configure Tools** (⚙️) menu, the model can emit standard tool calls to search the web or fetch URLs (autonomously or explicitly via `#web` in prompts).
  - The model emits a tool-call request, VS Code executes the web fetch in the background, feeds results back into the model's context window, and the model synthesizes the answer with citations.
- **Dedicated Companion MCP Search & Extraction Tools**:
  - Installing companion MCP tool presets via `Copilot Provider Bridge: Configure MCP Tools` adds direct-to-provider search pipelines:
    - `web-search-prime` & `minimax-mcp`: Direct provider search APIs authenticated via your own API keys.
    - `web-reader`: Deep web page reader that converts URLs into clean, LLM-friendly Markdown.
    - `zread`: Specialized documentation, issue, and GitHub repository search.

### 2. Vision & Multimodal Inputs (Text-Only vs. Multimodal Models)
- **Native Multimodal Models (`vision: true`)**:
  - Models such as `glm-5.4`, `deepseek-flash`, `MiniMax-M4`, `k3.2-flash` and `qwen4-max` accept image inputs directly.
  - You can drag-and-drop screenshots, mockups, and images directly into the chat prompt. The image payload is forwarded directly to the provider's multimodal endpoint.
- **Text-Only Coding Models (`vision: false`) + Vision Agent Tool**:
  - Frontier coding models like `glm-4.7` and `deepseek-v4-pro` are text-specialized.
  - When visual analysis is needed (e.g. analyzing a UI screenshot, chart, or layout mockup), prompt the model with the image path or URL:
    > *"Inspect the UI screenshot in `./assets/mockup.png` and generate the matching Tailwind CSS components."*
  - The text-only model automatically invokes the built-in **Vision Agent Tool** (`provider_bridge_analyze_visual`), which queries your configured vision backend (`GLM-4.6V`, `Qwen 4 Max`, etc.) and feeds structured OCR and layout analysis back into the coding session within its full context window (up to 1M on DeepSeek V4 Pro, ~200K on GLM-4.7).

## Editable Provider Catalog

The entire model catalog — providers, endpoints, token limits, vision backends, and MCP presets — can be overridden by a single user-editable file, so provider changes no longer wait on an extension release.

- **File**: `copilot-provider-bridge.jsonc` in your VS Code user directory (`%APPDATA%\Code\User\` on Windows, `~/.config/Code/User/` on Linux, `~/Library/Application Support/Code/User/` on macOS), next to `chatLanguageModels.json`.
- **Opt-in**: with no file present, bundled defaults are used. **`Copilot Provider Bridge: Customize Provider Catalog`** writes a commented template from those defaults and opens it; from then on the file wins.
- **Whole-section override**: each present top-level section (`providers`, `visionBackends`, `mcpPresets`) fully replaces the bundled defaults for that section; delete a section or the whole file to fall back. No deep merging happens.
- **Live reload**: the file is watched — save to apply changes without restarting VS Code. Invalid files are rejected with a warning (line/column reported) while the last-good catalog keeps serving.
- **IntelliSense**: a JSON Schema ships with the extension (`contributes.jsonValidation`), giving completions, hovers, and validation directly in the editor.
- **Derived fields**: `maxInputTokens = contextWindow - maxOutputTokens` and `secretInput = copilot-provider-bridge.<id>.apiKey` are computed when omitted. API keys are never stored in this file — they live in SecretStorage / `chatLanguageModels.json` exactly as before.
- **Usage tracking contract**: quota polling exists only for built-in ids with usage fetchers (`zai`, `deepseek`, `minimax`, `kimi`, `openrouter`). Custom providers serve models fine but show no quota badge; renaming a built-in `id` disables its usage tracking (renaming `name`/`description` is always safe).
- **Updates**: after updating the extension with an existing catalog file, a one-time notice points you to **Migrate Provider Catalog to Latest Defaults** — it backs up your file (newest 3 kept), regenerates a fresh template from the newest verified defaults, and opens both side-by-side for manual porting. No silent auto-merge ever touches your edits. **Reset Provider Catalog to Defaults** deletes the file for a clean restart.

## Commands

- **Copilot Provider Bridge: Quick Setup (Models & MCP Tools)** — run the first-time setup wizard to configure multiple providers and companion MCP tools in one pass; MCP presets are registered directly, with no target file to choose.
- **Copilot Provider Bridge: Add Model** — pick a single provider, select models, and optionally install companion MCP tools.
- **Copilot Provider Bridge: Remove Model** — select an installed provider group and remove it.
- **Copilot Provider Bridge: List Models** — inspect installed models, endpoints, and token limits.
- **Copilot Provider Bridge: Configure MCP Tools** — choose MCP presets; missing keys are prompted for once and stored in SecretStorage. Presets are registered at runtime and become available in chat and Copilot agent sessions immediately.
- **Copilot Provider Bridge: Remove MCP Server** — choose which extension-managed MCP servers to stop registering.
- **Copilot Provider Bridge: Configure Usage API Key** — securely store or update provider keys in extension SecretStorage for live status bar quota polling.
- **Copilot Provider Bridge: Select Status Bar Provider** — choose which provider's usage badge appears in the bottom status bar (or clear it for a neutral placeholder).
- **Copilot Provider Bridge: Refresh Plan Quotas & Balances** — query all active provider endpoints and update the status bar tooltip.
- **Copilot Provider Bridge: Select Vision Agent Model** — choose which multimodal model powers automatic visual analysis for text-only coding models.
- **Copilot Provider Bridge: Run Diagnostics & Connectivity Test** — test connectivity to all configured model endpoints and print a detailed report to the Output Channel.
- **Copilot Provider Bridge: Show Debug Output Logs** — open the dedicated Copilot Provider Bridge output log channel.
- **Copilot Provider Bridge: Toggle Debug Logging** — toggle verbose debug logging on or off.
- **Copilot Provider Bridge: Reset All Configuration & Clear Secrets** — reset all Copilot Provider Bridge settings, clear stored secrets in SecretStorage, clear the managed MCP server set, and remove any remaining bridge-authored legacy `mcp.json` entries.

- **Copilot Provider Bridge: Customize Provider Catalog (Editable Models & Endpoints)** — create (or recreate) the editable catalog file from the bundled defaults and open it.
- **Copilot Provider Bridge: Open Provider Catalog File** — reveal the catalog file, offering creation if absent.
- **Copilot Provider Bridge: Reload Provider Catalog** — force a re-read of the catalog file.
- **Copilot Provider Bridge: Migrate Provider Catalog to Latest Defaults** — back up the current file, regenerate from newest defaults, open both for manual porting.
- **Copilot Provider Bridge: Reset Provider Catalog to Defaults (Delete Customizations)** — delete the catalog file and revert to bundled defaults.
- **Copilot Provider Bridge: Check for Updated Models (models.dev)** — query live model specifications, context windows, and output limits from [models.dev](https://models.dev/) for any configured provider. Review detected additions/changes and selectively import them into your custom `copilot-provider-bridge.jsonc` file with zero blind overwrites.

## Developer & Maintainer Scripts

To maintain and audit model specifications against upstream directories:

```bash
# Audit curated coding plan providers (zai, minimax, kimi, qwen, deepseek)
npm run catalog:audit

# Include large aggregator providers (openrouter, nvidia with hundreds of models)
npm run catalog:audit -- --all

# Audit a specific provider explicitly (bypasses default opt-in exclusions)
npm run catalog:audit -- --provider openrouter

# Audit and print ready-to-paste TypeScript snippets for src/providers.ts
npm run catalog:audit -- --snippets

# Output structured JSON diff report
npm run catalog:audit -- --json
```

## Requirements

- **VS Code 1.125 or later** (Custom Endpoint provider went Stable May 28 2026).
- **GitHub Copilot Chat** extension installed.
- An API key for one of the providers above.

## Install (sideload)

```bash
git clone https://github.com/thejjw/copilot-provider-bridge
cd copilot-provider-bridge
npm install
npm run package
code --install-extension copilot-provider-bridge-0.4.7.vsix
```

### Upgrading from 0.4.5

Choose **Refresh All** to update existing provider groups and replace inline header credentials with VS Code’s `${apiKey}` template. This restores the full catalog selection. To keep a subset, use **Add Model** instead. For a custom catalog, migrate the catalog first.

### Upgrading from v0.1.0

Version 0.1.1 uses the new extension ID `thejjw.copilot-provider-bridge`. Before uninstalling the
former `thejjw.copilot-bridge` extension, run its **Reset All Configuration & Clear Secrets** command
to remove generated model/MCP configuration and stored keys. Install v0.1.1, then re-enter any API
keys because VS Code SecretStorage data is scoped to the extension ID.

### Upgrading from 0.4.3

0.4.4 sets both MiniMax models to MiniMax's recommended 512K client context window: 393,216 input and 131,072 output tokens. `MiniMax-M3.1-Flash` output drops from 524,288. An existing MiniMax group in `chatLanguageModels.json` keeps its old limits until you run **Quick Setup** or **Add Model** for MiniMax and confirm the default selection. If you have a custom `copilot-provider-bridge.jsonc`, port the change with **Migrate Provider Catalog to Latest Defaults**.

### Upgrading from 0.4.2

0.4.3 adds `MiniMax-M4` to the bundled MiniMax catalog, listed before `MiniMax-M3.1-Flash`. `chatLanguageModels.json` is not rewritten on upgrade, so an existing MiniMax group keeps only `MiniMax-M3.1-Flash`. Run **Quick Setup** or **Add Model** for MiniMax and confirm the default selection to add M4. If you have a custom `copilot-provider-bridge.jsonc`, port the change with **Migrate Provider Catalog to Latest Defaults**.

### Upgrading from 0.4.1

0.4.2 replaces `glm-5.3` with `glm-5.4` in the bundled catalog. `chatLanguageModels.json` is not rewritten on upgrade, so an existing Z.ai group keeps its old model list, including `glm-5.3`. Run **Quick Setup** or **Add Model** for Z.ai and confirm the default selection to rewrite the group with the current models. If you have a custom `copilot-provider-bridge.jsonc`, port the change with **Migrate Provider Catalog to Latest Defaults**.

## Security & Credential Storage Architecture

### 1. How Credentials Work in VS Code BYOK (Custom Endpoint)
- **Configuration Storage**: VS Code's native Custom Endpoint engine reads provider definitions and authentication headers directly from the user's private configuration file:
  - **Windows**: `%APPDATA%\Code\User\chatLanguageModels.json`
  - **macOS**: `~/Library/Application Support/Code/User/chatLanguageModels.json`
  - **Linux**: `~/.config/Code/User/chatLanguageModels.json`
- **Key storage**: Setup writes the API key once in the group’s `apiKey` field in `chatLanguageModels.json`. Model headers use `Bearer ${apiKey}`; VS Code substitutes the group key when sending a request. The group key is still plaintext on disk.
- **File Scope & Access**:
  - `chatLanguageModels.json` resides exclusively within your local OS user profile, protected by standard OS user account access controls.
  - It is **never committed to any git repository** or shared workspace folder.

### 2. Extension SecretStorage & Privacy Safeguards
- **Encrypted Background Storage**: API keys validated during setup are concurrently stored in VS Code's encrypted `SecretStorage` (`context.secrets` via Windows DPAPI, macOS Keychain, or Linux Secret Service) for local quota polling, status bar usage indicators, and diagnostic connectivity probes.
- **Zero Intermediate Proxy / Zero-Telemetry**: Copilot Provider Bridge does not proxy, intercept, or relay your chat traffic. All chat requests travel directly from VS Code to official provider endpoints over encrypted HTTPS/TLS.
- **Log Sanitization**: All keys are automatically redacted in extension logs and Output Channel messages (`Logger.maskSecret()` $\rightarrow$ `1234...567`). Connectivity diagnostics proactively sanitize any reflected credentials from upstream error responses.
- **Factory Reset**: You can clear all extension secrets and purge bridge configurations at any time via the Command Palette: **`Copilot Provider Bridge: Reset All Configuration & Clear Secrets`**.
- **MCP Credentials Are Never Written to `mcp.json`**: Companion MCP servers are registered through `vscode.lm.registerMcpServerDefinitionProvider`, so their API keys are read from encrypted SecretStorage every time VS Code asks for server definitions. No real key value is stored in any MCP configuration file.

### 3. Known Limitations & Security Tradeoffs
- **Why Plaintext on Disk Is Required in Current VS Code**:
  - Standard VS Code releases (checked through 1.144) do not expose a public API for third-party extensions to deposit secrets into VS Code Core's internal Custom Endpoint vault, nor is there an extension-callable command to open a provider-specific secret seeding dialog.
  - Consequently, Copilot Provider Bridge writes credentials into `chatLanguageModels.json` to enable automated setup and immediate chat execution without manual JSON hacking.
- **Exposure Scope**:
  - Encrypted `SecretStorage` protects the extension's background fetcher copies, but **does not encrypt the working JSON file on disk**.
  - Any script, process, or application running under your local OS user account (as well as unencrypted user profile backups or roaming profile syncs) can read `chatLanguageModels.json`.
- **Security Best Practices & Key Rotation**:
  - Use scoped API keys with spending limits or coding-plan specific sub-keys when available from your provider.
  - If your workstation user profile or backup storage is ever exported or compromised, rotate your provider API keys immediately.
  - Use **`Copilot Provider Bridge: Reset All Configuration & Clear Secrets`** to purge all stored credentials and bridge definitions from your machine.
- **Future Roadmap** (checked 2026-10-31, extension 0.4.0, `@types/vscode@1.144.0`):
  - **Secrets**: VS Code resolves `${input:...}` in `chatLanguageModels.json` from its own SecretStorage, and `requestHeaders` substitutes a `${apiKey}` token at request time, but no public API or command lets an extension provision that secret ([vscode#326434](https://github.com/microsoft/vscode/issues/326434)); `${env:...}` is not resolved either ([vscode#322545](https://github.com/microsoft/vscode/issues/322545), closed unfixed).
  - **In-process provider**: `vscode.lm.registerLanguageModelChatProvider` is stable but still lacks thinking and model-tuning metadata, so it cannot replace `chatLanguageModels.json` yet.
  - **Status bar auto-select** (removed): the badge previously tried to guess the active provider from quota shape, which was deterministic-but-wrong (it always picked the first configured percentage plan). If VS Code ever exposes an API to observe the currently selected chat model (e.g. an `onDidChangeChatModel` event or a readable `chat.selectedModel` context), auto-select can return as a *true* active-model tracker rather than a heuristic.

## How it works

1. **Models**: Writes `chatLanguageModels.json` with `vendor: customendpoint`, verified token limits (`maxInputTokens + maxOutputTokens = contextWindow`), model-level thinking configuration, and model-level auth header overrides (`requestHeaders: { "Authorization": "Bearer ${apiKey}" }`).
2. **MCP**: Registers the installed presets with `vscode.lm.registerMcpServerDefinitionProvider`, resolving each `${input:<id>}` placeholder from SecretStorage (or the `<PROVIDER>_API_KEY` environment fallback) into concrete headers/env. A one-time cleanup removes the bridge's own legacy `mcp.json` entries (only while transport/URL/command still match) and leaves customized or unrelated entries untouched.
3. **Vision Agent**: Built-in Language Model Tool automatically delegates visual tasks from text-only models to your preferred multimodal model backend.
4. **Usage**: Securely manages keys in extension SecretStorage (`context.secrets`) to poll active quota endpoints in background (Z.ai, DeepSeek, MiniMax, Kimi) and updates the compact status bar item and hover tooltip.
5. **Diagnostics**: Validates endpoint connectivity and outputs diagnostic information to the Output Channel to help troubleshoot authorization and network issues.

## Agent Harness & Agents Window (VS Code 1.144+)

VS Code 1.144 made the **Copilot harness** (a separate Agent Host process) the default for new agent sessions; 1.146 deprecated the Local harness (removal planned for February 2027) and introduced the **Agents window**.

- **Models**: VS Code serves Custom Endpoint models to the Copilot harness. Check `chat.agentHost.byokModels.enabled` if models are missing.
- **Remote sessions**: [VS Code 1.150](https://code.visualstudio.com/updates/v1_150) introduced experimental `chat.agentHost.byokModels.directEndpoints.enabled`. Enable it only for trusted hosts: eligible public HTTPS endpoints and their keys are shared with the Agent Host, which calls the provider directly. Models requiring unsupported request options (including some Messages thinking modes) can remain local-only. The bridge does not change these settings.
- **MCP presets**: Extension-provided servers are forwarded to harness sessions. The bridge registers fully resolved definitions (no `${input:...}`), which harness delivery requires. The resolved keys travel in memory to the Agent Host process and the agent runtime; they are still never written to `mcp.json`.
- **Vision tool**: Forwarded as a client tool that the model discovers on demand via tool search. Harness sessions may run in a git worktree or without an open folder, so pass **absolute** image paths; a relative path that cannot be found returns an error asking for an absolute one.
- **Agents window**: The bridge declares support for the desktop Agents window. Install it in the default profile to use MCP presets and the vision tool there. The quota badge is only visible in editor windows.
- **Enterprise policy**: `chat.mcp.access` (`none`/`registry`) and the `ChatAllowedMcpServers` / `ChatDeniedMcpServers` policies can block the presets. **Run Diagnostics** reports these settings.

## Acknowledgements & Font Credits

- Status bar visual quota indicators bundle [Datatype](https://franktisellano.github.io/datatype/) by [Frank Tisellano](https://github.com/franktisellano/datatype), licensed under the [SIL Open Font License 1.1](./media/fonts/OFL.txt).

## Support & Maintenance

This software is provided “as-is” without any express or implied warranty. The authors are not liable for any damages arising from its use.

This extension is developed and published primarily for personal use. The GitHub repository is provided as a public resource for transparency and reference only. While feedback, suggestions, and issue reports are welcome and appreciated, responses, active support, or ongoing maintenance are not guaranteed.

If you find this project helpful, feel free to support development:

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/thejjw)

## License

See `LICENSE`.

[^gemini-limits]: **Gemini API free-tier allowances as of December 2026.** Your project’s limits may differ.

    | Model | Requests/min | Input tokens/min | Requests/day |
    |---|---:|---:|---:|
    | `gemini-4-hydrogen` | 5 | 250,000 | 20 |
    | `gemini-helium` | 5 | 250,000 | 20 |
    | `gemini-3.5-flash-lite` | 15 | 250,000 | 500 |

    [Google’s rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) apply per project, not per API key. Daily quotas reset at midnight Pacific time. Exceeding any limit returns HTTP `429 RESOURCE_EXHAUSTED`.
