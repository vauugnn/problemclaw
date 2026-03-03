# OpenClaw — Product Brief

## Overview

OpenClaw is a CLI tool that scans codebases using AI (Google Gemini) to identify potential issues and automatically creates well-structured GitHub issues for developers to address.

## Target Users

- Individual developers managing open-source projects
- Small teams wanting automated code quality monitoring
- CI/CD pipelines running periodic code health checks

## Core Workflow

1. Developer runs `openclaw scan --repo owner/repo`
2. OpenClaw scans source files, groups them into token-aware chunks
3. Each chunk is analyzed by Gemini for bugs, security issues, performance problems, etc.
4. Results are deduplicated against existing GitHub issues
5. New issues are created with severity labels, code snippets, and suggested fixes

## Key Features

- **Smart scanning**: Respects .gitignore, skips binary files, configurable include/exclude patterns
- **Token-aware chunking**: Fits within Gemini's 1M context window efficiently
- **Deduplication**: Two-layer approach — AI-based (in-prompt) + Jaccard similarity post-processing
- **Structured output**: Issues include severity labels, file locations, code snippets, and actionable fix suggestions
- **Dry run mode**: Preview what would be created before committing
- **JSON output**: Machine-readable output for CI/CD integration
- **Zero-config auth**: Auto-detects GitHub credentials from gh CLI

## Non-Goals (Phase 1)

- npm publishing (run from source)
- Web UI or dashboard
- Multi-provider AI support (Gemini only)
- Auto-fix / PR creation
