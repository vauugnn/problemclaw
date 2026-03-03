import type { Category, Severity } from "./analysis.js";

export interface GitHubIssue {
  number: number;
  title: string;
  body: string;
  labels: string[];
  state: "open" | "closed";
  url: string;
}

export interface IssueCreateParams {
  title: string;
  body: string;
  labels: string[];
}

export interface DeduplicationResult {
  issue: IssueCreateParams;
  isDuplicate: boolean;
  similarTo?: GitHubIssue;
  similarity: number;
}

export interface IssueTemplate {
  title: string;
  severity: Severity;
  category: Category;
  description: string;
  file: string;
  startLine: number;
  endLine: number;
  snippet: string;
  suggestedFix: string;
}
