import type { Octokit } from "@octokit/rest";
import { parseRepo } from "./client.js";
import { logger } from "../utils/logger.js";

const PROBLEMCLAW_LABELS: Record<string, { color: string; description: string }> =
  {
    problemclaw: {
      color: "7B68EE",
      description: "Issue created by ProblemClaw",
    },
    "severity:critical": {
      color: "B60205",
      description: "Critical severity issue",
    },
    "severity:high": {
      color: "D93F0B",
      description: "High severity issue",
    },
    "severity:medium": {
      color: "FBCA04",
      description: "Medium severity issue",
    },
    "severity:low": {
      color: "0E8A16",
      description: "Low severity issue",
    },
  };

/**
 * Fetch all label names from the repo for AI-assisted label selection.
 */
export async function fetchRepoLabels(
  octokit: Octokit,
  repoString: string,
): Promise<string[]> {
  const { owner, repo } = parseRepo(repoString);

  try {
    const labels: string[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const response = await octokit.issues.listLabelsForRepo({
        owner,
        repo,
        per_page: perPage,
        page,
      });

      labels.push(...response.data.map((l) => l.name));

      if (response.data.length < perPage) break;
      page++;
    }

    logger.info(`Fetched ${labels.length} repo labels`);
    return labels;
  } catch {
    logger.warn("Could not fetch repo labels");
    return [];
  }
}

export async function ensureLabels(
  octokit: Octokit,
  repoString: string,
): Promise<void> {
  const { owner, repo } = parseRepo(repoString);

  let existingLabels: string[];
  try {
    const response = await octokit.issues.listLabelsForRepo({
      owner,
      repo,
      per_page: 100,
    });
    existingLabels = response.data.map((l) => l.name);
  } catch {
    logger.warn("Could not fetch existing labels, skipping label setup");
    return;
  }

  for (const [name, config] of Object.entries(PROBLEMCLAW_LABELS)) {
    if (existingLabels.includes(name)) continue;

    try {
      await octokit.issues.createLabel({
        owner,
        repo,
        name,
        color: config.color,
        description: config.description,
      });
      logger.debug(`Created label: ${name}`);
    } catch {
      logger.debug(`Label "${name}" may already exist, skipping`);
    }
  }
}
