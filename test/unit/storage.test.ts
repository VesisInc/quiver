import * as fs from 'fs/promises';
import * as path from 'path';
import * as storage from '../../src/utils/storage';
import * as vscode from 'vscode';

import { Prompt } from '../../src/types';
import { expect } from 'chai';

suite('Storage Utils', () => {
  const tmpDir = path.join(__dirname, '..', '..', '..', '.tmp-tests');
  const projectRoot = path.resolve(__dirname, '..', '..', '..');
  const mockContext = {
    subscriptions: [],
    globalStorageUri: vscode.Uri.file(tmpDir),
    asAbsolutePath: (rel: string) => path.join(projectRoot, rel)
  } as unknown as vscode.ExtensionContext;

  setup(async () => {
    await fs.mkdir(tmpDir, { recursive: true });
    // Clear any existing prompts.json so seeding runs
    try { await fs.unlink(path.join(tmpDir, 'prompts.json')); } catch {}
  });

  test('fetchPrompts returns array', async () => {
    const list = await storage.fetchPrompts(mockContext);
    expect(Array.isArray(list)).to.be.true;
  });

  test('appendPrompt adds item', async () => {
    const p: Prompt = { id: 'x', title: 't', description: 'd', tags: ['a'], content: 'c', author: 'u' };
    await storage.appendPrompt(mockContext, p);
    const list = await storage.fetchPrompts(mockContext);
    expect(list.find(i => i.id === 'x')).to.exist;
  });
});
