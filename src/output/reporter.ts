import chalk from "chalk";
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
  console.log(chalk.bold("OpenClaw Scan"));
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
