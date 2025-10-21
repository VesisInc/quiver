# Prompt Hub (VS Code Extension)

Prompt Hub is a collaborative hub to discover, use, and contribute code prompts directly inside VS Code.

- Discover: Browse categories and search across titles, descriptions, and tags.
- Use: Open prompt details and copy the content to your clipboard with one click.
- Contribute: Submit new prompts to the shared collection (simulated local JSON backend).

Note: For this exercise, the shared backend is simulated using `src/data/prompts.json`. In a real implementation, these calls would hit a service such as Firestore, MongoDB, or a REST API.

## Features

- Sidebar Tree View with categories: Trending, All Prompts, My Contributions
- Prompt detail Webview with Copy to Clipboard and Suggest an Edit
- Quick Search command for fuzzy search across prompts
- Contribute command for adding new prompts (appends to `src/data/prompts.json`)

## Commands

- Prompt Hub: Search Prompts — `prompt-hub.search`
- Prompt Hub: Contribute Prompt — `prompt-hub.contribute`
- Prompt Hub: Refresh — `prompt-hub.refresh`

## Settings

- `promptHub.defaultAuthor` — default author to attribute new contributions to (default: "Anonymous")

## Development

### Prerequisites
- Node.js 18+
- VS Code 1.91+

### Run
1. Install dependencies
2. Build the extension
3. Launch the Extension Development Host

### Tests

This project uses the official `@vscode/test-electron` harness with Mocha + Chai.

## Simulated Backend

- Data Model: Each prompt has the following fields:
  - id (string)
  - title (string)
  - description (string)
  - tags (string[])
  - content (string)
  - author (string)
- Storage: `src/data/prompts.json`
- Methods:
  - `fetchPrompts()` — reads the JSON file
  - `appendPrompt()` — appends a new prompt and writes back to the JSON file

In production, these should be replaced with API calls to your datastore.

## Screenshots (Description)

- Sidebar Tree View: Displays categories and prompt titles.
- Prompt Webview: Shows details with buttons to copy content or suggest edits.

## License

MIT
