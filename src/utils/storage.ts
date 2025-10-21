import * as fs from 'fs/promises';
import * as path from 'path';
import * as vscode from 'vscode';

import { Prompt } from '../types';

// Simulated persistence using the extension's global storage. On first run, we seed it
// from a packaged JSON file so the VSIX always has a default dataset.

const SEED_RELATIVE_PATH = path.join('assets', 'prompts.seed.json');

export async function getDataFilePath(context: vscode.ExtensionContext): Promise<string> {
  const storageDir = context.globalStorageUri.fsPath;
  await fs.mkdir(storageDir, { recursive: true });
  return path.join(storageDir, 'prompts.json');
}

async function getSeedFilePath(context: vscode.ExtensionContext): Promise<string> {
  return context.asAbsolutePath(SEED_RELATIVE_PATH);
}

async function ensureDataFileExists(context: vscode.ExtensionContext, dataFile: string) {
  try {
    await fs.access(dataFile);
    return;
  } catch {
    try {
      const seedPath = await getSeedFilePath(context);
      const seedRaw = await fs.readFile(seedPath, 'utf-8');
      await fs.writeFile(dataFile, seedRaw, 'utf-8');
    } catch (e) {
      // If seed missing, start with empty array
      await fs.writeFile(dataFile, '[]', 'utf-8');
    }
  }
}

export async function fetchPrompts(context: vscode.ExtensionContext): Promise<Prompt[]> {
  try {
    const file = await getDataFilePath(context);
    await ensureDataFileExists(context, file);
    const raw = await fs.readFile(file, 'utf-8');
    const data = JSON.parse(raw) as any[];
    const normalized: Prompt[] = (Array.isArray(data) ? data : []).map((p: any) => ({
      id: String(p?.id ?? ''),
      title: String(p?.title ?? 'Prompt'),
      description: String(p?.description ?? ''),
      tags: Array.isArray(p?.tags) ? p.tags.filter((t: any) => typeof t === 'string') : [],
      content: String(p?.content ?? ''),
      author: String(p?.author ?? '')
    }));
    return normalized;
  } catch (err) {
    console.error('Failed to read prompts.json', err);
    vscode.window.showErrorMessage('Prompt Hub: Failed to load prompts.');
    return [];
  }
}

export async function appendPrompt(context: vscode.ExtensionContext, prompt: Prompt): Promise<void> {
  try {
    const file = await getDataFilePath(context);
    await ensureDataFileExists(context, file);
    let current: Prompt[] = [];
    try {
      const raw = await fs.readFile(file, 'utf-8');
      current = JSON.parse(raw) as Prompt[];
    } catch {
      current = [];
    }

    current.push(prompt);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(current, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write prompts.json', err);
    vscode.window.showErrorMessage('Prompt Hub: Failed to save your contribution.');
    throw err;
  }
}
