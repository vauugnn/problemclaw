# OpenClaw

AI-powered codebase scanner that identifies potential issues and creates GitHub issues automatically.

OpenClaw uses Google Gemini to analyze your source code for bugs, security vulnerabilities, performance problems, and other issues — then creates well-structured GitHub issues for anything it finds.

## Quick Start

```bash
# Set up API keys
export GEMINI_API_KEY="your-gemini-key"
# GitHub auth: either gh CLI (auto-detected) or:
export GITHUB_TOKEN="your-github-token"

# Run a scan (dry run first)
npx tsx src/cli.ts scan --repo owner/repo --dry-run

# Create issues for real
npx tsx src/cli.ts scan --repo owner/repo
```

## Installation

```bash
git clone <repo-url>
cd problemclaw
npm install
npm run build
```

## Usage

### Scan Command

```bash
openclaw scan [path] [options]

Options:
  -r, --repo <owner/repo>      Target GitHub repository (required)
  -t, --token <token>           GitHub PAT (default: auto-detect)
  -g, --gemini-key <key>        Gemini API key (default: $GEMINI_API_KEY)
  -d, --dry-run                 Preview issues without creating them
  -j, --json                    JSON output
  -s, --severity <level>        Min severity: critical|high|medium|low (default: medium)
  -c, --categories <list>       Comma-separated categories
  -m, --max-issues <n>          Max issues to create (default: 10)
  --model <model>               Gemini model (default: gemini-2.5-flash)
```

### Init Command

```bash
openclaw init    # Creates .openclawrc.json with defaults
```

### Auth Command

```bash
openclaw auth    # Check authentication status
```

## Configuration

Create `.openclawrc.json` in your project root:

```json
{
  "repo": "owner/repo",
  "severity": "medium",
  "maxIssues": 10,
  "labels": ["openclaw"],
  "exclude": [
    "**/node_modules/**",
    "**/dist/**",
    "**/build/**"
  ]
}
```

## Authentication

OpenClaw auto-detects GitHub credentials:

1. **gh CLI** (recommended): If you have `gh` installed and authenticated, it works automatically
2. **Environment variable**: Set `GITHUB_TOKEN`
3. **CLI flag**: Pass `--token`

For Gemini, set `GEMINI_API_KEY` or pass `--gemini-key`.

## Issue Categories

| Category | Description |
|---|---|
| `bug` | Logic errors, incorrect behavior |
| `security` | Injection, auth bypasses, data exposure |
| `performance` | N+1 queries, memory leaks, blocking ops |
| `maintainability` | Dead code, excessive complexity |
| `error-handling` | Swallowed errors, missing boundaries |
| `type-safety` | Unsafe assertions, missing null checks |
| `concurrency` | Race conditions, deadlocks |
| `memory-leak` | Event listener leaks, unclosed resources |

## Development

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run build         # Build with tsup
npm run lint          # Type-check
```

## Architecture

```
Scanner (globby)  →  Chunker (token-aware)  →  Analyzer (Gemini)
                                                      |
                                             Deduplicator ← GitHub Client
                                                      |
                                                Issue Creator → Reporter
```

## License

MIT
