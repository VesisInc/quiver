import * as vscode from 'vscode';

export async function registerCommandSafe<T extends any[]>(
  context: vscode.ExtensionContext,
  commandId: string,
  callback: (...args: T) => any
) {
  try {
    const existing = await vscode.commands.getCommands(true);
    if (existing.includes(commandId)) {
      // Already registered in this session; avoid duplicate registration error
      return;
    }
    const disposable = vscode.commands.registerCommand(commandId, callback as any);
    context.subscriptions.push(disposable);
  } catch (e) {
    // Fallback: attempt to register and ignore duplicate errors
    try {
      const disposable = vscode.commands.registerCommand(commandId, callback as any);
      context.subscriptions.push(disposable);
    } catch {
      // noop
    }
  }
}
