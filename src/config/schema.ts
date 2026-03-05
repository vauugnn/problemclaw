import { z } from "zod";

export const severitySchema = z.enum(["critical", "high", "medium", "low"]);

export const categorySchema = z.enum([
  "bug",
  "security",
  "performance",
  "maintainability",
  "error-handling",
  "type-safety",
  "concurrency",
  "memory-leak",
  "architecture",
  "ux",
  "feature-gap",
  "accessibility",
]);

export const configSchema = z.object({
  repo: z.string().regex(/^[^/]+\/[^/]+$/, "Must be in owner/repo format").optional(),
  githubToken: z.string().optional(),
  geminiKey: z.string().optional(),
  model: z.string().default("gemini-2.5-flash"),
  severity: severitySchema.default("medium"),
  categories: z.array(categorySchema).default([
    "bug",
    "security",
    "performance",
    "maintainability",
    "error-handling",
    "type-safety",
    "concurrency",
    "memory-leak",
    "architecture",
    "ux",
    "feature-gap",
    "accessibility",
  ]),
  maxIssues: z.number().int().min(1).max(50).default(10),
  include: z
    .array(z.string())
    .default(["**/*.{ts,tsx,js,jsx,py,go,rs,java,rb,php,c,cpp,h,hpp,cs}"]),
  exclude: z
    .array(z.string())
    .default([
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.git/**",
      "**/vendor/**",
      "**/__pycache__/**",
      "**/coverage/**",
      "**/*.min.js",
      "**/*.bundle.js",
      "**/package-lock.json",
      "**/yarn.lock",
      "**/pnpm-lock.yaml",
    ]),
  chunkSize: z.number().int().min(10_000).max(900_000).default(400_000),
  concurrency: z.number().int().min(1).max(10).default(3),
  labels: z.array(z.string()).default(["problemclaw"]),
  dryRun: z.boolean().default(false),
  review: z.boolean().default(false),
  json: z.boolean().default(false),
});

export type ConfigInput = z.input<typeof configSchema>;
export type ConfigOutput = z.output<typeof configSchema>;

export function validateConfig(input: unknown): ConfigOutput {
  return configSchema.parse(input);
}

export function validatePartialConfig(
  input: unknown,
): Partial<ConfigOutput> {
  return configSchema.partial().parse(input);
}
