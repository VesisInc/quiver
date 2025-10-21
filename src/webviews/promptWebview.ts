import * as vscode from 'vscode';

import { Prompt } from '../types';

export async function showPromptWebview(context: vscode.ExtensionContext, prompt: Prompt) {
  const panel = vscode.window.createWebviewPanel(
    'promptHub.promptDetail',
    `Prompt: ${prompt.title ?? 'Prompt'}`,
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true
    }
  );

    panel.webview.html = getHtml(context, panel.webview, prompt);

  panel.webview.onDidReceiveMessage(async (msg: { type: 'copy' | 'suggest-edit' }) => {
    try {
      switch (msg.type) {
        case 'copy':
          await vscode.env.clipboard.writeText(prompt.content);
          vscode.window.showInformationMessage('Prompt copied to clipboard.');
          break;
        case 'suggest-edit': {
          const newContent = await vscode.window.showInputBox({
            prompt: 'Suggest an edit to this prompt',
            value: prompt.content,
            ignoreFocusOut: true
          });
          if (newContent && newContent !== prompt.content) {
            vscode.window.showInformationMessage('Suggestion captured locally. In a real app, this would submit to backend.');
          }
          break;
        }
      }
    } catch (e) {
      vscode.window.showErrorMessage('Prompt Hub: Action failed.');
    }
  });
}

function getHtml(context: vscode.ExtensionContext, webview: vscode.Webview, prompt: Prompt): string {
  const nonce = getNonce();
  const csp = `default-src 'none'; img-src ${webview.cspSource} https: data:; style-src 'nonce-${nonce}' ${webview.cspSource}; script-src 'nonce-${nonce}';`;
  const styles = `
    <style nonce="${nonce}">
      body { font-family: var(--vscode-font-family); padding: 16px; color: var(--vscode-foreground); }
      h1 { font-size: 1.4rem; margin-bottom: 4px; }
      .desc { color: var(--vscode-descriptionForeground); margin-bottom: 8px; }
      .tags { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 10px 0 14px; }
      .tags-label { font-size: 0.85rem; color: var(--vscode-descriptionForeground); margin-right: 4px; }
      .tag { display: inline-block; padding: 3px 10px; background: var(--vscode-badge-background); color: var(--vscode-badge-foreground); border: 1px solid var(--vscode-input-border); border-radius: 9999px; font-size: 0.8rem; font-weight: 500; letter-spacing: .2px; }
      pre { background: var(--vscode-textBlockQuote-background); padding: 12px; border-radius: 6px; white-space: pre-wrap; }
      .actions { margin-top: 12px; display: flex; gap: 8px; }
      button { padding: 6px 10px; cursor: pointer; }
    </style>
  `;

    const safe = normalizePrompt(prompt);
    const escaped = safe.content.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tags: string[] = safe.tags;
    const desc: string = safe.description;

  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta http-equiv="Content-Security-Policy" content="${csp}" />
      ${styles}
    </head>
    <body>
        <h1>${safe.title}</h1>
  <div class="desc">${desc}</div>
  <div class="tags">${tags.length ? `<span class="tags-label">Tags:</span> ` : ''}${tags.map(t => `<span class="tag">${escapeHtml(String(t))}</span>`).join(' ')}</div>
      <pre>${escaped}</pre>
      <div class="actions">
        <button id="copy">Copy to Clipboard</button>
        <button id="suggest">Suggest an Edit</button>
      </div>
      <script nonce="${nonce}">
        const vscode = acquireVsCodeApi();
        document.getElementById('copy').addEventListener('click', () => {
          vscode.postMessage({ type: 'copy' });
        });
        document.getElementById('suggest').addEventListener('click', () => {
          vscode.postMessage({ type: 'suggest-edit' });
        });
      </script>
    </body>
  </html>`;
}

function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

// Test helper: render HTML without needing a real WebviewPanel
export function __test_renderHtml(prompt: Prompt): string {
  const fakeContext = {} as unknown as vscode.ExtensionContext;
  const fakeWebview = { cspSource: 'vscode-resource:' } as unknown as vscode.Webview;
  return getHtml(fakeContext, fakeWebview, prompt);
}

  function normalizePrompt(p: any): { title: string; description: string; tags: string[]; content: string; author: string } {
    const title = typeof p?.title === 'string' ? p.title : 'Prompt';
    const description = typeof p?.description === 'string' ? p.description : '';
    const tags = Array.isArray(p?.tags) ? p.tags.filter((t: any) => typeof t === 'string') : [];
    const content = typeof p?.content === 'string' ? p.content : '';
    const author = typeof p?.author === 'string' ? p.author : '';
    return { title, description, tags, content, author };
  }

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
