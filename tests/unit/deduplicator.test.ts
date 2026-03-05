import { describe, it, expect } from "vitest";
import { deduplicateIssues } from "../../src/core/deduplicator.js";
import type { AnalysisIssue, GitHubIssue } from "../../src/types/index.js";

function makeIssue(overrides: Partial<AnalysisIssue> = {}): AnalysisIssue {
  return {
    title: "Null pointer in auth handler",
    description: "The auth handler does not check for null user",
    severity: "high",
    category: "bug",
    location: {
      file: "src/auth.ts",
      startLine: 10,
      endLine: 15,
      snippet: "if (user.id) { ... }",
    },
    suggestedFix: "Add null check: if (user?.id)",
    confidence: 0.9,
    labels: [],
    ...overrides,
  };
}

function makeGitHubIssue(
  overrides: Partial<GitHubIssue> = {},
): GitHubIssue {
  return {
    number: 1,
    title: "Bug: null pointer in authentication",
    body: "The auth handler crashes when user is null",
    labels: ["bug"],
    state: "open",
    url: "https://github.com/owner/repo/issues/1",
    ...overrides,
  };
}

describe("deduplicateIssues", () => {
  it("returns unique issues when no existing issues match", () => {
    const issues = [makeIssue()];
    const results = deduplicateIssues(issues, [], ["problemclaw"]);

    expect(results).toHaveLength(1);
    expect(results[0].isDuplicate).toBe(false);
  });

  it("marks similar issues as duplicates", () => {
    const issues = [
      makeIssue({ title: "Null pointer in auth handler" }),
    ];
    const existing = [
      makeGitHubIssue({ title: "Null pointer in auth handler" }),
    ];

    const results = deduplicateIssues(issues, existing, ["problemclaw"]);

    expect(results).toHaveLength(1);
    expect(results[0].isDuplicate).toBe(true);
  });

  it("allows distinct issues through", () => {
    const issues = [
      makeIssue({ title: "SQL injection in search endpoint" }),
    ];
    const existing = [
      makeGitHubIssue({ title: "Fix CSS alignment on dashboard" }),
    ];

    const results = deduplicateIssues(issues, existing, ["problemclaw"]);

    expect(results).toHaveLength(1);
    expect(results[0].isDuplicate).toBe(false);
  });

  it("deduplicates within the same batch", () => {
    const issues = [
      makeIssue({ title: "Null pointer in auth handler" }),
      makeIssue({ title: "Null pointer in auth handler" }),
    ];

    const results = deduplicateIssues(issues, [], ["problemclaw"]);

    const unique = results.filter((r) => !r.isDuplicate);
    expect(unique).toHaveLength(1);
  });

  it("formats issue body with severity labels", () => {
    const issues = [makeIssue({ severity: "critical" })];
    const results = deduplicateIssues(issues, [], ["problemclaw"]);

    expect(results[0].issue.labels).toContain("severity:critical");
    expect(results[0].issue.labels).toContain("problemclaw");
  });

  it("includes severity in title prefix", () => {
    const issues = [makeIssue({ severity: "high" })];
    const results = deduplicateIssues(issues, [], ["problemclaw"]);

    expect(results[0].issue.title).toMatch(/^\[high\]/);
  });
});
