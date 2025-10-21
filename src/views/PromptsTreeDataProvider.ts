import * as vscode from 'vscode';

import { Prompt, PromptCategory } from '../types';

export class TreeNode extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly contextValue: 'category' | 'prompt',
    public readonly prompt?: Prompt
  ) {
  super(label, collapsibleState);
    if (contextValue === 'prompt') {
      this.command = {
        command: 'prompt-hub.openPrompt',
        title: 'Open Prompt',
        arguments: [this]
      };
      this.tooltip = prompt?.description ?? '';
      this.description = Array.isArray(prompt?.tags) ? prompt!.tags.join(', ') : '';
      this.iconPath = new vscode.ThemeIcon('comment-discussion');
    } else {
      this.iconPath = new vscode.ThemeIcon('filter');
    }
  }
}

export class PromptsTreeDataProvider implements vscode.TreeDataProvider<TreeNode> {
  private _onDidChangeTreeData: vscode.EventEmitter<TreeNode | undefined | null | void> = new vscode.EventEmitter<TreeNode | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<TreeNode | undefined | null | void> = this._onDidChangeTreeData.event;

  private prompts: Prompt[] = [];

  constructor(private readonly context: vscode.ExtensionContext, prompts: Prompt[]) {
    this.prompts = prompts;
  }

  setPrompts(prompts: Prompt[]) {
    this.prompts = prompts;
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TreeNode): vscode.TreeItem | Thenable<vscode.TreeItem> {
    return element;
  }

  getChildren(element?: TreeNode | undefined): vscode.ProviderResult<TreeNode[]> {
    if (!element) {
      const categories: PromptCategory[] = ['Trending', 'All Prompts', 'My Contributions'];
      return categories.map((c) => new TreeNode(c, vscode.TreeItemCollapsibleState.Collapsed, 'category'));
    }

    if (element.contextValue === 'category') {
      switch (element.label as PromptCategory) {
        case 'Trending':
          // naive trending: top 5 by title alphabetical
          return this.prompts
            .slice()
            .sort((a, b) => a.title.localeCompare(b.title))
            .slice(0, 5)
            .map(p => new TreeNode(p.title || 'Prompt', vscode.TreeItemCollapsibleState.None, 'prompt', normalizePrompt(p)));
        case 'All Prompts':
          return this.prompts
            .slice()
            .sort((a, b) => a.title.localeCompare(b.title))
            .map(p => new TreeNode(p.title || 'Prompt', vscode.TreeItemCollapsibleState.None, 'prompt', normalizePrompt(p)));
        case 'My Contributions':
          const authorDefault = vscode.workspace.getConfiguration().get<string>('promptHub.defaultAuthor', 'Anonymous');
          const mine = this.prompts.filter(p => p.author === authorDefault);
          return mine.map(p => new TreeNode(p.title || 'Prompt', vscode.TreeItemCollapsibleState.None, 'prompt', normalizePrompt(p)));
      }
    }
    return [];
  }
}

function normalizePrompt(p: any) {
  return {
    id: String(p?.id ?? ''),
    title: typeof p?.title === 'string' ? p.title : 'Prompt',
    description: typeof p?.description === 'string' ? p.description : '',
    tags: Array.isArray(p?.tags) ? p.tags.filter((t: any) => typeof t === 'string') : [],
    content: typeof p?.content === 'string' ? p.content : '',
    author: typeof p?.author === 'string' ? p.author : ''
  };
}
