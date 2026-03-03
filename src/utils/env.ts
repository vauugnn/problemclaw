import { execSync } from "child_process";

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
  return process.env.GEMINI_API_KEY;
}
