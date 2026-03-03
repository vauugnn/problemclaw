import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdirSync, writeFileSync, rmSync } from "fs";
import { join } from "path";
import { chunkFiles } from "../../src/core/chunker.js";

const FIXTURE_DIR = join(process.cwd(), "tests/fixtures/chunker-test");

beforeAll(() => {
  mkdirSync(join(FIXTURE_DIR, "src"), { recursive: true });

  // Small file (~25 tokens at 4 chars/token)
  writeFileSync(
    join(FIXTURE_DIR, "src/small.ts"),
    'export const x = 1;\nexport const y = 2;\nexport const z = 3;\n',
  );

  // Medium file (~100 tokens)
  writeFileSync(
    join(FIXTURE_DIR, "src/medium.ts"),
    "x".repeat(400),
  );

  // Large file (~250 tokens)
  writeFileSync(
    join(FIXTURE_DIR, "src/large.ts"),
    "y".repeat(1000),
  );
});

afterAll(() => {
  rmSync(FIXTURE_DIR, { recursive: true, force: true });
});

describe("chunkFiles", () => {
  it("puts all files in one chunk when total is under limit", async () => {
    const chunks = await chunkFiles(
      FIXTURE_DIR,
      ["src/small.ts", "src/medium.ts"],
      10_000,
    );

    expect(chunks).toHaveLength(1);
    expect(chunks[0].files).toHaveLength(2);
    expect(chunks[0].chunkIndex).toBe(0);
  });

  it("splits files into multiple chunks when exceeding limit", async () => {
    const chunks = await chunkFiles(
      FIXTURE_DIR,
      ["src/small.ts", "src/medium.ts", "src/large.ts"],
      200, // small enough to force splits
    );

    expect(chunks.length).toBeGreaterThan(1);
  });

  it("handles oversized single file as its own chunk", async () => {
    const chunks = await chunkFiles(
      FIXTURE_DIR,
      ["src/large.ts"],
      50, // far smaller than the file
    );

    expect(chunks).toHaveLength(1);
    expect(chunks[0].files).toHaveLength(1);
    expect(chunks[0].files[0].path).toBe("src/large.ts");
  });

  it("assigns correct chunk indices", async () => {
    const chunks = await chunkFiles(
      FIXTURE_DIR,
      ["src/small.ts", "src/medium.ts", "src/large.ts"],
      200,
    );

    for (let i = 0; i < chunks.length; i++) {
      expect(chunks[i].chunkIndex).toBe(i);
    }
  });

  it("returns empty array for no files", async () => {
    const chunks = await chunkFiles(FIXTURE_DIR, [], 10_000);
    expect(chunks).toHaveLength(0);
  });
});
