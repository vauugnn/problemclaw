# OpenClaw — Technical Brief

## Stack

- **Runtime**: Node.js >= 20 (ESM)
- **Language**: TypeScript 5.7+ (strict mode)
- **AI**: Google Gemini via `@google/genai` SDK
- **GitHub**: `@octokit/rest`
- **CLI**: Commander.js
- **Config**: cosmiconfig + Zod
- **Build**: tsup (ESM output, node20 target)
- **Test**: Vitest

## Architecture

### Pipeline Flow

```
CLI (Commander) → Config (cosmiconfig + Zod)
                → Scanner (globby, .gitignore-aware)
                → Chunker (token-aware, ~400K per chunk)
                → Analyzer (Gemini API with responseSchema)
                → Deduplicator (Jaccard similarity + AI in-prompt)
                → Issue Creator (Octokit)
                → Reporter (chalk/ora terminal or JSON)
```

### Key Design Decisions

1. **ESM-only**: Required by chalk 5, ora 8, globby 14
2. **Token estimation**: Character-based heuristic (~4 chars/token) instead of heavy tokenizer dependency
3. **Structured output**: Gemini `responseSchema` for server-side JSON validation
4. **Chunking strategy**: 400K tokens per chunk leaves room for system prompt + existing issues within 1M limit
5. **Deduplication**: Jaccard similarity threshold of 0.4 to catch near-duplicates without over-filtering
6. **Retry logic**: Exponential backoff (1s, 2s, 4s, 8s) with max 3 retries for transient API errors

### Auth Strategy

```
gh auth token → $GITHUB_TOKEN → CLI --token flag
```

Auto-detect prioritizes gh CLI for zero-config experience.

### Error Handling

- Gemini rate limit: exponential backoff
- File read errors: skip with warning, continue
- GitHub API errors: surface to user with clear message
- Missing auth: exit with setup instructions

## File Structure

```
src/
├── cli.ts              # Entry point
├── commands/           # scan, init, auth
├── core/               # scanner, chunker, analyzer, deduplicator, pipeline
├── github/             # client, issues, labels
├── config/             # loader, schema, defaults
├── prompts/            # system prompt, analysis prompt, Gemini schemas
├── output/             # reporter, json-reporter, spinner
├── types/              # TypeScript interfaces
└── utils/              # tokens, retry, logger, env
```
