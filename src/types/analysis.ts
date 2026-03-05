export type Severity = "critical" | "high" | "medium" | "low";

export type Category =
  | "bug"
  | "security"
  | "performance"
  | "maintainability"
  | "error-handling"
  | "type-safety"
  | "concurrency"
  | "memory-leak"
  | "architecture"
  | "ux"
  | "feature-gap"
  | "accessibility";

export interface CodeLocation {
  file: string;
  startLine: number;
  endLine: number;
  snippet: string;
}

export interface AnalysisIssue {
  title: string;
  description: string;
  severity: Severity;
  category: Category;
  location: CodeLocation;
  suggestedFix: string;
  confidence: number; // 0-1
  labels: string[]; // AI-suggested labels from the repo's existing labels
}

export interface AnalysisResult {
  issues: AnalysisIssue[];
  filesAnalyzed: string[];
  tokensUsed: number;
  modelUsed: string;
  durationMs: number;
}

export interface ChunkAnalysisRequest {
  files: FileContent[];
  existingIssueTitles: string[];
  categories: Category[];
  minSeverity: Severity;
}

export interface FileContent {
  path: string;
  content: string;
  language: string;
}
