import * as vscode from 'vscode';

import { PromptsTreeDataProvider, TreeNode } from './views/PromptsTreeDataProvider';
import { appendPrompt, fetchPrompts } from './utils/storage';

import { Prompt } from './types';
import { fuzzySearch } from './utils/search';
import { registerCommandSafe } from './utils/commands';
import { showPromptWebview } from './webviews/promptWebview';

export let treeProvider: PromptsTreeDataProvider | undefined;

export function getTreeProvider() {
  return treeProvider;
}

export async function activate(context: vscode.ExtensionContext) {
  const prompts = await fetchPrompts(context);
  treeProvider = new PromptsTreeDataProvider(context, prompts);
  // Bind provider to the contributed view to avoid duplicate sections
  const registration = vscode.window.registerTreeDataProvider('promptHub.view', treeProvider);
  context.subscriptions.push(registration);

  await registerCommandSafe(context, 'prompt-hub.refresh', async () => {
      const latest = await fetchPrompts(context);
      treeProvider?.setPrompts(latest);
    });

  await registerCommandSafe(context, 'prompt-hub.search', async () => {
      try {
        const latest = await fetchPrompts(context);
        const qp = vscode.window.createQuickPick<{ label: string; description: string; detail: string; prompt: Prompt }>();
        qp.matchOnDescription = true;
        qp.matchOnDetail = true;
        qp.placeholder = 'Search prompts by title, description, or tags';

        const updateItems = (value: string) => {
          const results = fuzzySearch(latest, value || '');
          qp.items = results.map((p: Prompt) => ({
            label: p.title,
            description: p.tags.join(', '),
            detail: p.description,
            prompt: p
          }));
        };

        updateItems('');
  qp.onDidChangeValue((v: string) => updateItems(v));
        qp.onDidAccept(() => {
          const sel = qp.selectedItems[0];
          if (sel) {
            showPromptWebview(context, sel.prompt);
          }
          qp.hide();
        });
        qp.show();
      } catch (err) {
        vscode.window.showErrorMessage('Prompt Hub: Search failed.');
      }
    });

  await registerCommandSafe(context, 'prompt-hub.contribute', async () => {
      try {
        const title = await vscode.window.showInputBox({ prompt: 'Prompt title', ignoreFocusOut: true });
        if (!title) { return; }
        const description = await vscode.window.showInputBox({ prompt: 'Short description', ignoreFocusOut: true });
        if (!description) { return; }
        const tagsInput = await vscode.window.showInputBox({ prompt: 'Tags (comma separated)', ignoreFocusOut: true });
        const content = await vscode.window.showInputBox({ prompt: 'Prompt content', ignoreFocusOut: true, value: '' });
        if (!content) { return; }
        const authorDefault = vscode.workspace.getConfiguration().get<string>('promptHub.defaultAuthor', 'Anonymous');
        const author = await vscode.window.showInputBox({ prompt: 'Author', value: authorDefault, ignoreFocusOut: true }) || authorDefault;

        const id = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
        const prompt: Prompt = {
          id,
          title,
          description: description || '',
          tags: (tagsInput || '').split(',').map((t: string) => t.trim()).filter(Boolean),
          content,
          author
        };
        await appendPrompt(context, prompt);
        vscode.window.showInformationMessage('Prompt Hub: Contribution added.');
        const latest = await fetchPrompts(context);
        treeProvider?.setPrompts(latest);
      } catch (err) {
        vscode.window.showErrorMessage('Prompt Hub: Failed to add contribution.');
      }
    });

  await registerCommandSafe(context, 'prompt-hub.openPrompt', async (arg?: any) => {
    try {
      let promptToOpen: Prompt | undefined;
      if (arg && (arg as TreeNode).prompt) {
        promptToOpen = (arg as TreeNode).prompt;
      } else if (arg && typeof arg === 'object' && 'title' in arg && 'content' in arg) {
        promptToOpen = arg as Prompt;
      }
      if (!promptToOpen) {
        vscode.window.showWarningMessage('Prompt Hub: No prompt selected to open.');
        return;
      }
      await showPromptWebview(context, promptToOpen);
    } catch (e) {
      vscode.window.showErrorMessage('Prompt Hub: Failed to open prompt.');
    }
  });
}

export function deactivate() {
  // no-op
}
