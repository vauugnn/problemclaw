import type { OpenClawConfig } from "../types/index.js";

export const DEFAULT_CONFIG: Omit<OpenClawConfig, "repo"> = {
  model: "gemini-2.5-flash",
  severity: "medium",
  categories: [
    "bug",
    "security",
    "performance",
    "maintainability",
    "error-handling",
    "type-safety",
    "concurrency",
    "memory-leak",
  ],
  maxIssues: 10,
  include: ["**/*.{ts,tsx,js,jsx,py,go,rs,java,rb,php,c,cpp,h,hpp,cs}"],
  exclude: [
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
  ],
  chunkSize: 400_000,
  concurrency: 3,
  labels: ["openclaw"],
  dryRun: false,
  json: false,
};

export const SEVERITY_ORDER: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};
