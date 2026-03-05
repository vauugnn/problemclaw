import { Octokit } from "@octokit/rest";
import { getGitHubToken } from "../utils/env.js";

let octokitInstance: Octokit | null = null;

export function createClient(token?: string): Octokit {
  const resolvedToken = token ?? getGitHubToken();

  if (!resolvedToken) {
    throw new Error(
      [
        "GitHub authentication required.",
        "",
        "Options:",
        "  1. Install gh CLI and run: gh auth login",
        "  2. Set GITHUB_TOKEN environment variable",
        "  3. Pass --token flag to problemclaw scan",
      ].join("\n"),
    );
  }

  octokitInstance = new Octokit({ auth: resolvedToken });
  return octokitInstance;
}

export function getClient(): Octokit {
  if (!octokitInstance) {
    throw new Error("GitHub client not initialized. Call createClient first.");
  }
  return octokitInstance;
}

export function parseRepo(repo: string): { owner: string; repo: string } {
  const parts = repo.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(`Invalid repo format: "${repo}". Expected owner/repo`);
  }
  return { owner: parts[0], repo: parts[1] };
}
