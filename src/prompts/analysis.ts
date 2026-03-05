import type { FileContent, Category, Severity } from "../types/index.js";
import { SYSTEM_PROMPT } from "./system.js";

export function buildAnalysisPrompt(
  files: FileContent[],
  existingIssueTitles: string[],
  categories: Category[],
  minSeverity: Severity,
  repoLabels: string[] = [],
): string {
  const fileBlocks = files
    .map(
      (f) =>
        `### File: ${f.path} (${f.language})\n\`\`\`${f.language}\n${f.content}\n\`\`\``,
    )
    .join("\n\n");

  const existingIssuesBlock =
    existingIssueTitles.length > 0
      ? `## Existing GitHub Issues (DO NOT duplicate)\n${existingIssueTitles.map((t) => `- ${t}`).join("\n")}`
      : "## Existing GitHub Issues\nNone currently open.";

  const labelsBlock =
    repoLabels.length > 0
      ? `## Available Repository Labels\nPick 1-3 labels from this list that best describe each issue. Only use labels from this list.\n${repoLabels.map((l) => `- ${l}`).join("\n")}`
      : "## Available Repository Labels\nNo labels available. Return an empty labels array for each issue.";

  return `${SYSTEM_PROMPT}

## Configuration
- **Categories to check**: ${categories.join(", ")}
- **Minimum severity**: ${minSeverity}
- Only report issues at or above the minimum severity level.

${existingIssuesBlock}

${labelsBlock}

## Source Code to Analyze

${fileBlocks}

Analyze the above code and return all issues found. Be thorough but avoid false positives.`;
}

export function buildSystemInstruction(): string {
  return SYSTEM_PROMPT;
}
