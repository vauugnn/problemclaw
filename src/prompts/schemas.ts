import { Type } from "@google/genai";

/**
 * Gemini responseSchema for structured issue output.
 * Uses the @google/genai Type system for server-side validation.
 */
export const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description:
              "Concise issue title suitable for a GitHub issue, max 100 chars",
          },
          description: {
            type: Type.STRING,
            description:
              "Comprehensive, multi-paragraph description (minimum 3 paragraphs). Must include: (1) Problem statement — what is happening and the root cause, (2) Impact — who is affected and how, with specific scenarios, (3) Current vs expected behavior, (4) Context — how this relates to the broader codebase/product, (5) Edge cases that make it worse. Write like a detailed GitHub issue a developer unfamiliar with the code can fully understand. Never be brief — explain thoroughly.",
          },
          severity: {
            type: Type.STRING,
            enum: ["critical", "high", "medium", "low"],
            description: "Issue severity level",
          },
          category: {
            type: Type.STRING,
            enum: [
              "bug",
              "security",
              "performance",
              "maintainability",
              "error-handling",
              "type-safety",
              "concurrency",
              "memory-leak",
              "architecture",
              "ux",
              "feature-gap",
              "accessibility",
            ],
            description: "Issue category",
          },
          file: {
            type: Type.STRING,
            description: "File path where the issue was found",
          },
          startLine: {
            type: Type.NUMBER,
            description: "Starting line number of the problematic code",
          },
          endLine: {
            type: Type.NUMBER,
            description: "Ending line number of the problematic code",
          },
          snippet: {
            type: Type.STRING,
            description: "The relevant code snippet",
          },
          suggestedFix: {
            type: Type.STRING,
            description:
              "Thorough recommended approach (minimum 2 paragraphs). Must include: (1) Strategy — the overall approach and reasoning, (2) Key changes — what files/components need to change and why, (3) Acceptance criteria — bullet list of concrete, testable conditions for 'done', (4) Considerations — trade-offs, risks, or things to watch out for. Describe the target behavior, not just code to paste.",
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score between 0 and 1",
          },
          labels: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
            },
            description:
              "Labels from the repository's existing labels that best match this issue. Pick 1-3 labels that accurately describe the issue type, area, or priority. Only use labels from the provided list.",
          },
        },
        required: [
          "title",
          "description",
          "severity",
          "category",
          "file",
          "startLine",
          "endLine",
          "snippet",
          "suggestedFix",
          "confidence",
          "labels",
        ],
      },
    },
  },
  required: ["issues"],
} as const;
