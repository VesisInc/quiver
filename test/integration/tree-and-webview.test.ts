import * as assert from 'assert';
import * as vscode from 'vscode';

import { PromptsTreeDataProvider } from '../../src/views/PromptsTreeDataProvider'
import seedPrompts from '../../src/data/prompts.json';

suite('TreeView and Webview Integration', () => {
  test('Trending and All Prompts show seed prompts; My Contributions only shows user prompts', async () => {
    const ext = vscode.extensions.getExtension('your-name.prompt-hub');
    assert.ok(ext, 'Extension not found');
    await ext!.activate();

    // Use 'u' which exists as author in the seed file
    await vscode.workspace.getConfiguration().update('promptHub.defaultAuthor', 'u', vscode.ConfigurationTarget.Global);
    const provider = new PromptsTreeDataProvider({} as any, seedPrompts as any);
    const roots = await provider.getChildren();
    const labels = roots?.map((r: any) => r.label) ?? [];
    assert.ok(labels.includes('Trending'));
    assert.ok(labels.includes('All Prompts'));
    assert.ok(labels.includes('My Contributions'));

    const allNode = roots!.find((r: any) => r.label === 'All Prompts');
    const allChildren = await provider.getChildren(allNode);
    assert.ok((allChildren?.length ?? 0) >= 2, 'Expected seed prompts in All Prompts');

    const trendingNode = roots!.find((r: any) => r.label === 'Trending');
    const trendingChildren = await provider.getChildren(trendingNode);
    assert.ok((trendingChildren?.length ?? 0) >= 1, 'Expected at least one prompt in Trending');

    const myNode = roots!.find((r: any) => r.label === 'My Contributions');
    const myChildren = await provider.getChildren(myNode);
    // Ensure all items are authored by 'u'
    assert.ok((myChildren?.length ?? 0) >= 1, 'Expected prompts in My Contributions');
    const myTitles = new Set(myChildren!.map((n: any) => n.label));
    const expectedMine = (seedPrompts as any[]).filter(p => p.author === 'u').map(p => p.title);
    // Exactly matches the set of seed prompts by 'u'
    assert.deepStrictEqual(new Set(expectedMine), myTitles);
  });

  test('Clicking a prompt opens the webview without error', async () => {
    const ext = vscode.extensions.getExtension('your-name.prompt-hub');
    assert.ok(ext, 'Extension not found');
    await ext!.activate();

    const provider = new PromptsTreeDataProvider({} as any, seedPrompts as any);
    const roots = await provider.getChildren();
    const allNode = roots!.find((r: any) => r.label === 'All Prompts');
    const allChildren = await provider.getChildren(allNode);
    assert.ok((allChildren?.length ?? 0) > 0, 'No prompts available to test webview open');

    const first = allChildren![0];
    await vscode.commands.executeCommand('prompt-hub.openPrompt', first);
    assert.ok(true);
  });
});
