import { GoogleGenAI } from "@google/genai";
import { buildAnalysisPrompt } from "../prompts/analysis.js";
import { analysisResponseSchema } from "../prompts/schemas.js";
import { withRetry } from "../utils/retry.js";
import { logger } from "../utils/logger.js";
import type {
  AnalysisIssue,
  AnalysisResult,
  FileChunk,
  Category,
  Severity,
} from "../types/index.js";

export async function analyzeChunk(
  chunk: FileChunk,
  existingIssueTitles: string[],
  options: {
    geminiKey: string;
    model: string;
    categories: Category[];
    minSeverity: Severity;
    repoLabels?: string[];
  },
): Promise<AnalysisResult> {
  const startTime = Date.now();

  const genai = new GoogleGenAI({ apiKey: options.geminiKey });

  const files = chunk.files.map((f) => ({
    path: f.path,
    content: f.content,
    language: f.language,
  }));

  const prompt = buildAnalysisPrompt(
    files,
    existingIssueTitles,
    options.categories,
    options.minSeverity,
    options.repoLabels ?? [],
  );

  const response = await withRetry(async () => {
    const result = await genai.models.generateContent({
      model: options.model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        temperature: 0.2,
      },
    });

    const text = result.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }

    return JSON.parse(text) as {
      issues: Array<{
        title: string;
        description: string;
        severity: string;
        category: string;
        file: string;
        startLine: number;
        endLine: number;
        snippet: string;
        suggestedFix: string;
        confidence: number;
        labels: string[];
      }>;
    };
  });

  const durationMs = Date.now() - startTime;

  // Map flat Gemini response to AnalysisIssue with nested location
  const issues: AnalysisIssue[] = (response.issues ?? [])
    .filter((raw) => raw.confidence >= 0.5)
    .map((raw) => ({
      title: raw.title,
      description: raw.description,
      severity: raw.severity as AnalysisIssue["severity"],
      category: raw.category as AnalysisIssue["category"],
      location: {
        file: raw.file,
        startLine: raw.startLine,
        endLine: raw.endLine,
        snippet: raw.snippet,
      },
      suggestedFix: raw.suggestedFix,
      confidence: raw.confidence,
      labels: raw.labels ?? [],
    }));

  logger.info(
    `Chunk ${chunk.chunkIndex}: found ${issues.length} issues in ${durationMs}ms`,
  );

  return {
    issues,
    filesAnalyzed: chunk.files.map((f) => f.path),
    tokensUsed: chunk.totalTokens,
    modelUsed: options.model,
    durationMs,
  };
}
