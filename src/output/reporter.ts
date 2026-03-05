import chalk from "chalk";
import { createInterface } from "node:readline/promises";
import type { DeduplicationResult, GitHubIssue } from "../types/index.js";

const SEVERITY_COLORS: Record<string, (text: string) => string> = {
  critical: chalk.bgRed.white.bold,
  high: chalk.red.bold,
  medium: chalk.yellow,
  low: chalk.green,
};

export function reportScanStart(
  path: string,
  repo: string,
  fileCount: number,
): void {
  console.log();
  console.log(chalk.bold("ProblemClaw Scan"));
  console.log(chalk.dim("─".repeat(50)));
  console.log(`  Path:  ${chalk.cyan(path)}`);
  console.log(`  Repo:  ${chalk.cyan(repo)}`);
  console.log(`  Files: ${chalk.cyan(String(fileCount))}`);
  console.log(chalk.dim("─".repeat(50)));
  console.log();
}

export function reportIssuesFound(results: DeduplicationResult[]): void {
  const unique = results.filter((r) => !r.isDuplicate);
  const duplicates = results.filter((r) => r.isDuplicate);

  if (unique.length === 0) {
    console.log(chalk.green.bold("\n✓ No new issues found.\n"));
    if (duplicates.length > 0) {
      console.log(
        chalk.dim(
          `  (${duplicates.length} potential issues already tracked in existing GitHub issues)`,
        ),
      );
    }
    return;
  }

  console.log(
    chalk.bold(`\nFound ${unique.length} new issue(s):`),
  );
  console.log();

  for (const result of unique) {
    const severity = result.issue.title.match(/\[(\w+)\]/)?.[1] ?? "medium";
    const colorFn = SEVERITY_COLORS[severity] ?? chalk.white;
    console.log(`  ${colorFn(`[${severity}]`)} ${result.issue.title.replace(/\[\w+\]\s*/, "")}`);
  }

  if (duplicates.length > 0) {
    console.log(
      chalk.dim(`\n  ${duplicates.length} duplicate(s) skipped`),
    );
  }

  console.log();
}

export function reportCreatedIssues(issues: GitHubIssue[]): void {
  if (issues.length === 0) return;

  console.log(chalk.bold.green(`\n✓ Created ${issues.length} GitHub issue(s):\n`));

  for (const issue of issues) {
    console.log(`  #${issue.number} ${issue.title}`);
    console.log(chalk.dim(`    ${issue.url}`));
  }

  console.log();
}

export function reportDryRun(results: DeduplicationResult[]): void {
  const unique = results.filter((r) => !r.isDuplicate);

  console.log(chalk.yellow.bold("\n[DRY RUN] Issues that would be created:\n"));

  for (const result of unique) {
    console.log(chalk.bold(`  Title: ${result.issue.title}`));
    console.log(chalk.dim(`  Labels: ${result.issue.labels.join(", ")}`));
    console.log();
  }
}

export async function reviewIssues(
  results: DeduplicationResult[],
): Promise<DeduplicationResult[]> {
  const unique = results.filter((r) => !r.isDuplicate);

  if (unique.length === 0) {
    console.log(chalk.green.bold("\n✓ No new issues found.\n"));
    return [];
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const approved: DeduplicationResult[] = [];

  console.log(
    chalk.bold(`\nFound ${unique.length} issue(s) to review:\n`),
  );

  for (let i = 0; i < unique.length; i++) {
    const result = unique[i];
    const severity =
      result.issue.title.match(/\[(\w+)\]/)?.[1] ?? "medium";
    const colorFn = SEVERITY_COLORS[severity] ?? chalk.white;
    const title = result.issue.title.replace(/\[\w+\]\s*/, "");

    console.log(chalk.dim("═".repeat(60)));
    console.log(
      `  ${chalk.bold(`Issue ${i + 1}/${unique.length}`)}  ${colorFn(`[${severity}]`)}`,
    );
    console.log(`  ${chalk.bold(title)}`);
    console.log(chalk.dim("─".repeat(60)));
    console.log();

    // Print the full issue body (description, location, fix)
    const bodyLines = result.issue.body.split("\n");
    for (const line of bodyLines) {
      console.log(`  ${line}`);
    }

    console.log();
    console.log(chalk.dim("─".repeat(60)));

    const answer = await rl.question(
      `  ${chalk.cyan("Create this issue?")} (${chalk.green("y")}es / ${chalk.red("n")}o / ${chalk.yellow("q")}uit review): `,
    );

    const choice = answer.trim().toLowerCase();

    if (choice === "y" || choice === "yes") {
      approved.push(result);
      console.log(chalk.green("  ✓ Approved\n"));
    } else if (choice === "q" || choice === "quit") {
      console.log(chalk.yellow("\n  Stopped review.\n"));
      break;
    } else {
      console.log(chalk.dim("  Skipped\n"));
    }
  }

  rl.close();

  console.log(
    chalk.bold(
      `\n${approved.length} of ${unique.length} issue(s) approved.\n`,
    ),
  );

  return approved;
}

export function reportError(message: string): void {
  console.error(chalk.red.bold(`\n✗ Error: ${message}\n`));
}

export function reportSummary(stats: {
  filesScanned: number;
  chunksAnalyzed: number;
  issuesFound: number;
  issuesCreated: number;
  duplicatesSkipped: number;
  durationMs: number;
}): void {
  console.log(chalk.dim("─".repeat(50)));
  console.log(chalk.bold("Summary"));
  console.log(`  Files scanned:     ${stats.filesScanned}`);
  console.log(`  Chunks analyzed:   ${stats.chunksAnalyzed}`);
  console.log(`  Issues found:      ${stats.issuesFound}`);
  console.log(`  Issues created:    ${stats.issuesCreated}`);
  console.log(`  Duplicates skipped: ${stats.duplicatesSkipped}`);
  console.log(
    `  Duration:          ${(stats.durationMs / 1000).toFixed(1)}s`,
  );
  console.log(chalk.dim("─".repeat(50)));
}
