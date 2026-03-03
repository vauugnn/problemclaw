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
              "Detailed description of the issue, why it matters, and its impact",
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
              "Concrete code or steps to fix the issue",
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score between 0 and 1",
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
        ],
      },
    },
  },
  required: ["issues"],
} as const;
