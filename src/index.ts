export { runPipeline } from "./core/pipeline.js";
export { scanFiles } from "./core/scanner.js";
export { chunkFiles } from "./core/chunker.js";
export { analyzeChunk } from "./core/analyzer.js";
export { deduplicateIssues } from "./core/deduplicator.js";
export { createClient } from "./github/client.js";
export { loadConfigFile, mergeConfig } from "./config/loader.js";
export { validateConfig } from "./config/schema.js";

export type {
  ProblemClawConfig,
  AnalysisIssue,
  AnalysisResult,
  GitHubIssue,
  DeduplicationResult,
  FileChunk,
  Severity,
  Category,
} from "./types/index.js";
