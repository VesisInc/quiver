import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Activation', () => {
  test('Extension activates and registers commands', async () => {
    const ext = vscode.extensions.getExtension('your-name.prompt-hub');
    assert.ok(ext, 'Extension not found');
    await ext!.activate();
    const cmds = await vscode.commands.getCommands(true);
    assert.ok(cmds.includes('prompt-hub.search'));
    assert.ok(cmds.includes('prompt-hub.contribute'));
  });
});
