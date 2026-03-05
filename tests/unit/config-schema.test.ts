import { describe, it, expect } from "vitest";
import { validateConfig, validatePartialConfig } from "../../src/config/schema.js";

describe("validateConfig", () => {
  it("validates a complete config", () => {
    const config = validateConfig({
      repo: "owner/repo",
    });

    expect(config.repo).toBe("owner/repo");
    expect(config.model).toBe("gemini-2.5-flash");
    expect(config.severity).toBe("medium");
    expect(config.maxIssues).toBe(10);
    expect(config.chunkSize).toBe(400_000);
    expect(config.dryRun).toBe(false);
  });

  it("rejects invalid repo format", () => {
    expect(() => validateConfig({ repo: "invalid" })).toThrow();
    expect(() => validateConfig({ repo: "" })).toThrow();
    expect(() => validateConfig({ repo: "a/b/c" })).toThrow();
  });

  it("accepts valid severity levels", () => {
    for (const severity of ["critical", "high", "medium", "low"]) {
      const config = validateConfig({ repo: "a/b", severity });
      expect(config.severity).toBe(severity);
    }
  });

  it("rejects invalid severity levels", () => {
    expect(() =>
      validateConfig({ repo: "a/b", severity: "extreme" }),
    ).toThrow();
  });

  it("clamps maxIssues to valid range", () => {
    expect(() =>
      validateConfig({ repo: "a/b", maxIssues: 0 }),
    ).toThrow();
    expect(() =>
      validateConfig({ repo: "a/b", maxIssues: 100 }),
    ).toThrow();
  });

  it("applies defaults for unspecified fields", () => {
    const config = validateConfig({ repo: "a/b" });
    expect(config.concurrency).toBe(3);
    expect(config.labels).toEqual(["problemclaw"]);
    expect(config.json).toBe(false);
  });
});

describe("validatePartialConfig", () => {
  it("validates partial config without repo", () => {
    const partial = validatePartialConfig({ severity: "high" });
    expect(partial.severity).toBe("high");
    expect(partial.repo).toBeUndefined();
  });

  it("accepts empty object", () => {
    const partial = validatePartialConfig({});
    expect(partial).toEqual({});
  });
});
