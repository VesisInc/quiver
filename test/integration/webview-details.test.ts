import * as vscode from 'vscode';

import { __test_renderHtml } from '../../src/webviews/promptWebview';
import { expect } from 'chai';
import seedPrompts from '../../src/data/prompts.json';

suite('Webview shows all prompt details', () => {
  test('Opening a prompt renders title, description, tags and content', async () => {
    const ext = vscode.extensions.getExtension('your-name.prompt-hub');
    expect(ext).to.exist;
    await ext!.activate();

    const p = seedPrompts[0];
    const html = __test_renderHtml({
      id: p.id,
      title: p.title,
      description: p.description,
      tags: p.tags as string[],
      content: p.content,
      author: p.author
    } as any);

    expect(html).to.contain(p.title);
    expect(html).to.contain(p.description);
    for (const tag of p.tags as string[]) {
      expect(html).to.contain(tag);
    }
    // content is escaped into <pre>, check for at least a unique fragment
    const fragment = String(p.content).split(/\s+/).slice(0, 3).join(' ');
    expect(html).to.contain(fragment.slice(0, 5));
  });
});
