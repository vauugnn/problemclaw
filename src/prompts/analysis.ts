import type { FileContent, Category, Severity } from "../types/index.js";
import { SYSTEM_PROMPT } from "./system.js";

export function buildAnalysisPrompt(
  files: FileContent[],
  existingIssueTitles: string[],
  categories: Category[],
  minSeverity: Severity,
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

  return `${SYSTEM_PROMPT}

## Configuration
- **Categories to check**: ${categories.join(", ")}
- **Minimum severity**: ${minSeverity}
- Only report issues at or above the minimum severity level.

${existingIssuesBlock}

## Source Code to Analyze

${fileBlocks}

Analyze the above code and return all issues found. Be thorough but avoid false positives.`;
}

export function buildSystemInstruction(): string {
  return SYSTEM_PROMPT;
}
