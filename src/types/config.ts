import type { Category, Severity } from "./analysis.js";

export interface OpenClawConfig {
  repo: string;
  githubToken?: string;
  geminiKey?: string;
  model: string;
  severity: Severity;
  categories: Category[];
  maxIssues: number;
  include: string[];
  exclude: string[];
  chunkSize: number;
  concurrency: number;
  labels: string[];
  dryRun: boolean;
  json: boolean;
}

export type PartialConfig = Partial<OpenClawConfig>;
