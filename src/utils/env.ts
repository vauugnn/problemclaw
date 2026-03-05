import { execSync } from "child_process";
import { getSavedGeminiKey } from "./credentials.js";

export function getGitHubToken(): string | undefined {
  // Strategy 1: try gh CLI
  try {
    const token = execSync("gh auth token", {
      encoding: "utf-8",
      timeout: 5000,
      stdio: ["pipe", "pipe", "pipe"],
    }).trim();
    if (token) return token;
  } catch {
    // gh CLI not available or not authenticated
  }

  // Strategy 2: environment variable
  return process.env.GITHUB_TOKEN;
}

export function getGeminiKey(): string | undefined {
  return process.env.GEMINI_API_KEY ?? getSavedGeminiKey();
}

/**
 * Auto-detect owner/repo from git remote origin URL.
 * Supports both HTTPS and SSH formats.
 */
export function detectRepo(): string | undefined {
  try {
    const url = execSync("git remote get-url origin", {
      encoding: "utf-8",
      timeout: 5000,
      stdio: ["pipe", "pipe", "pipe"],
    }).trim();

    // SSH: git@github.com:owner/repo.git
    const sshMatch = url.match(/github\.com[:/]([^/]+\/[^/.]+?)(?:\.git)?$/);
    if (sshMatch) return sshMatch[1];

    // HTTPS: https://github.com/owner/repo.git
    const httpsMatch = url.match(/github\.com\/([^/]+\/[^/.]+?)(?:\.git)?$/);
    if (httpsMatch) return httpsMatch[1];
  } catch {
    // Not a git repo or no remote
  }
  return undefined;
}
