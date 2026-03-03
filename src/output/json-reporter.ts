import type { DeduplicationResult, GitHubIssue } from "../types/index.js";

export interface JsonReport {
  scan: {
    filesScanned: number;
    chunksAnalyzed: number;
    durationMs: number;
  };
  issues: {
    title: string;
    labels: string[];
    isDuplicate: boolean;
    similarity: number;
    created?: {
      number: number;
      url: string;
    };
  }[];
  summary: {
    total: number;
    unique: number;
    duplicates: number;
    created: number;
  };
}

export function buildJsonReport(
  results: DeduplicationResult[],
  createdIssues: GitHubIssue[],
  stats: {
    filesScanned: number;
    chunksAnalyzed: number;
    durationMs: number;
  },
): JsonReport {
  const createdMap = new Map(
    createdIssues.map((i) => [i.title, i]),
  );

  return {
    scan: stats,
    issues: results.map((r) => {
      const created = createdMap.get(r.issue.title);
      return {
        title: r.issue.title,
        labels: r.issue.labels,
        isDuplicate: r.isDuplicate,
        similarity: r.similarity,
        ...(created && {
          created: {
            number: created.number,
            url: created.url,
          },
        }),
      };
    }),
    summary: {
      total: results.length,
      unique: results.filter((r) => !r.isDuplicate).length,
      duplicates: results.filter((r) => r.isDuplicate).length,
      created: createdIssues.length,
    },
  };
}

export function printJsonReport(report: JsonReport): void {
  console.log(JSON.stringify(report, null, 2));
}
