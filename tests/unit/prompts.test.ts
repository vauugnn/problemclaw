import { describe, it, expect } from "vitest";
import { buildAnalysisPrompt } from "../../src/prompts/analysis.js";
import { SYSTEM_PROMPT } from "../../src/prompts/system.js";

describe("SYSTEM_PROMPT", () => {
  it("includes key instruction sections", () => {
    expect(SYSTEM_PROMPT).toContain("Guidelines");
    expect(SYSTEM_PROMPT).toContain("Categories to check");
    expect(SYSTEM_PROMPT).toContain("Severity levels");
    expect(SYSTEM_PROMPT).toContain("Deduplication");
  });
});

describe("buildAnalysisPrompt", () => {
  it("includes file content in the prompt", () => {
    const prompt = buildAnalysisPrompt(
      [{ path: "src/app.ts", content: "const x = 1;", language: "typescript" }],
      [],
      ["bug", "security"],
      "medium",
    );

    expect(prompt).toContain("src/app.ts");
    expect(prompt).toContain("const x = 1;");
    expect(prompt).toContain("typescript");
  });

  it("includes existing issue titles for deduplication", () => {
    const prompt = buildAnalysisPrompt(
      [{ path: "app.py", content: "pass", language: "python" }],
      ["Fix auth bug", "Add rate limiting"],
      ["bug"],
      "low",
    );

    expect(prompt).toContain("Fix auth bug");
    expect(prompt).toContain("Add rate limiting");
    expect(prompt).toContain("DO NOT duplicate");
  });

  it("shows 'None' when no existing issues", () => {
    const prompt = buildAnalysisPrompt(
      [{ path: "app.py", content: "pass", language: "python" }],
      [],
      ["bug"],
      "low",
    );

    expect(prompt).toContain("None currently open");
  });

  it("includes category and severity configuration", () => {
    const prompt = buildAnalysisPrompt(
      [{ path: "app.py", content: "pass", language: "python" }],
      [],
      ["security", "performance"],
      "high",
    );

    expect(prompt).toContain("security, performance");
    expect(prompt).toContain("Minimum severity**: high");
  });
});
