import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "fs";
import { join } from "path";
import { scanFiles, detectLanguage } from "../../src/core/scanner.js";

const FIXTURE_DIR = join(process.cwd(), "tests/fixtures/sample-repo");

beforeAll(() => {
  mkdirSync(join(FIXTURE_DIR, "src"), { recursive: true });
  mkdirSync(join(FIXTURE_DIR, "node_modules/dep"), { recursive: true });

  writeFileSync(
    join(FIXTURE_DIR, "src/app.ts"),
    'export const app = "hello";',
  );
  writeFileSync(
    join(FIXTURE_DIR, "src/utils.js"),
    "module.exports = {};",
  );
  writeFileSync(
    join(FIXTURE_DIR, "src/styles.css"),
    "body { margin: 0; }",
  );
  writeFileSync(
    join(FIXTURE_DIR, "node_modules/dep/index.js"),
    "module.exports = {};",
  );
});

afterAll(() => {
  rmSync(FIXTURE_DIR, { recursive: true, force: true });
});

describe("detectLanguage", () => {
  it("detects TypeScript files", () => {
    expect(detectLanguage("src/app.ts")).toBe("typescript");
    expect(detectLanguage("src/app.tsx")).toBe("typescript");
  });

  it("detects JavaScript files", () => {
    expect(detectLanguage("src/app.js")).toBe("javascript");
    expect(detectLanguage("src/app.jsx")).toBe("javascript");
  });

  it("detects Python files", () => {
    expect(detectLanguage("main.py")).toBe("python");
  });

  it("returns unknown for unrecognized extensions", () => {
    expect(detectLanguage("styles.css")).toBe("unknown");
    expect(detectLanguage("README.md")).toBe("unknown");
  });
});

describe("scanFiles", () => {
  it("finds source files and respects include patterns", async () => {
    const result = await scanFiles({
      path: FIXTURE_DIR,
      include: ["**/*.{ts,js}"],
      exclude: ["**/node_modules/**"],
    });

    expect(result.files).toContain("src/app.ts");
    expect(result.files).toContain("src/utils.js");
    expect(result.totalFiles).toBe(2);
  });

  it("excludes node_modules", async () => {
    const result = await scanFiles({
      path: FIXTURE_DIR,
      include: ["**/*.js"],
      exclude: ["**/node_modules/**"],
    });

    const hasNodeModules = result.files.some((f) =>
      f.includes("node_modules"),
    );
    expect(hasNodeModules).toBe(false);
  });

  it("excludes non-matching extensions", async () => {
    const result = await scanFiles({
      path: FIXTURE_DIR,
      include: ["**/*.ts"],
      exclude: [],
    });

    expect(result.files).toContain("src/app.ts");
    expect(result.files).not.toContain("src/utils.js");
    expect(result.files).not.toContain("src/styles.css");
  });
});
