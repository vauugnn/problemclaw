import type { Octokit } from "@octokit/rest";
import { parseRepo } from "./client.js";
import { logger } from "../utils/logger.js";
import type { GitHubIssue, IssueCreateParams } from "../types/index.js";

export async function fetchExistingIssues(
  octokit: Octokit,
  repoString: string,
): Promise<GitHubIssue[]> {
  const { owner, repo } = parseRepo(repoString);
  const issues: GitHubIssue[] = [];

  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await octokit.issues.listForRepo({
      owner,
      repo,
      state: "open",
      per_page: perPage,
      page,
    });

    if (response.data.length === 0) break;

    for (const issue of response.data) {
      // Skip pull requests (GitHub API returns PRs in issues endpoint)
      if (issue.pull_request) continue;

      issues.push({
        number: issue.number,
        title: issue.title,
        body: issue.body ?? "",
        labels: issue.labels
          .map((l) => (typeof l === "string" ? l : l.name ?? ""))
          .filter(Boolean),
        state: issue.state as "open" | "closed",
        url: issue.html_url,
      });
    }

    if (response.data.length < perPage) break;
    page++;
  }

  logger.info(`Fetched ${issues.length} existing open issues`);
  return issues;
}

export async function createIssue(
  octokit: Octokit,
  repoString: string,
  params: IssueCreateParams,
): Promise<GitHubIssue> {
  const { owner, repo } = parseRepo(repoString);

  const response = await octokit.issues.create({
    owner,
    repo,
    title: params.title,
    body: params.body,
    labels: params.labels,
  });

  const created: GitHubIssue = {
    number: response.data.number,
    title: response.data.title,
    body: response.data.body ?? "",
    labels: response.data.labels
      .map((l) => (typeof l === "string" ? l : l.name ?? ""))
      .filter(Boolean),
    state: response.data.state as "open" | "closed",
    url: response.data.html_url,
  };

  logger.info(`Created issue #${created.number}: ${created.title}`);
  return created;
}
