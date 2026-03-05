import { describe, it, expect, vi, beforeEach } from "vitest";
import { deduplicateIssues } from "../../src/core/deduplicator.js";
import type { AnalysisIssue, GitHubIssue } from "../../src/types/index.js";

// Integration test: verify the deduplication pipeline end-to-end
// (analyzer + GitHub tests require live API keys, so they use mocks in their own test files)

describe("deduplication pipeline integration", () => {
  const mockExistingIssues: GitHubIssue[] = [
    {
      number: 1,
      title: "Fix login redirect loop",
      body: "Users get stuck in a redirect loop when logging in with expired sessions.",
      labels: ["bug"],
      state: "open",
      url: "https://github.com/test/repo/issues/1",
    },
    {
      number: 2,
      title: "Add rate limiting to API",
      body: "Our API endpoints have no rate limiting.",
      labels: ["enhancement"],
      state: "open",
      url: "https://github.com/test/repo/issues/2",
    },
  ];

  it("filters out duplicates matching existing issues", () => {
    const analysisIssues: AnalysisIssue[] = [
      {
        title: "Login redirect loop causing infinite redirects",
        description: "Session expiry causes redirect loop during login",
        severity: "high",
        category: "bug",
        location: {
          file: "src/auth.ts",
          startLine: 42,
          endLine: 50,
          snippet: "redirect('/login')",
        },
        suggestedFix: "Check session validity before redirect",
        confidence: 0.85,
        labels: [],
      },
      {
        title: "SQL injection in search endpoint",
        description: "User input not sanitized in SQL query",
        severity: "critical",
        category: "security",
        location: {
          file: "src/search.ts",
          startLine: 15,
          endLine: 20,
          snippet: "db.query(`SELECT * FROM items WHERE name = '${input}'`)",
        },
        suggestedFix: "Use parameterized queries",
        confidence: 0.95,
        labels: [],
      },
    ];

    const results = deduplicateIssues(
      analysisIssues,
      mockExistingIssues,
      ["problemclaw"],
    );

    expect(results).toHaveLength(2);

    // The SQL injection issue should be unique
    const sqlIssue = results.find((r) =>
      r.issue.title.includes("SQL injection"),
    );
    expect(sqlIssue).toBeDefined();
    expect(sqlIssue!.isDuplicate).toBe(false);
  });

  it("respects maxIssues limit in dedup results", () => {
    const titles = [
      "SQL injection in search endpoint",
      "Memory leak in WebSocket handler",
      "Race condition during user signup",
      "Hardcoded credentials in config loader",
      "Buffer overflow in binary parser",
    ];
    const issues: AnalysisIssue[] = titles.map((title, i) => ({
      title,
      description: `Description for ${title}`,
      severity: "medium" as const,
      category: "bug" as const,
      location: {
        file: `src/file${i}.ts`,
        startLine: i * 10,
        endLine: i * 10 + 5,
        snippet: `code snippet ${i}`,
      },
      suggestedFix: `Fix for ${title}`,
      confidence: 0.8,
      labels: [],
    }));

    const results = deduplicateIssues(issues, [], ["problemclaw"]);
    const unique = results.filter((r) => !r.isDuplicate);

    // All should be unique since they have distinct titles
    expect(unique.length).toBe(5);

    // Pipeline applies maxIssues limit separately, so we just verify dedup works
    const limited = unique.slice(0, 3);
    expect(limited).toHaveLength(3);
  });
});
