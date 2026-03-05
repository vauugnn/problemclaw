import pLimit from "p-limit";
import { scanFiles } from "./scanner.js";
import { chunkFiles } from "./chunker.js";
import { analyzeChunk } from "./analyzer.js";
import { deduplicateIssues } from "./deduplicator.js";
import { createClient } from "../github/client.js";
import { fetchExistingIssues, createIssue } from "../github/issues.js";
import { ensureLabels, fetchRepoLabels } from "../github/labels.js";
import {
  reportScanStart,
  reportIssuesFound,
  reportCreatedIssues,
  reportDryRun,
  reportSummary,
  reviewIssues,
} from "../output/reporter.js";
import {
  buildJsonReport,
  printJsonReport,
} from "../output/json-reporter.js";
import { setJsonMode } from "../output/spinner.js";
import {
  startSpinner,
  updateSpinner,
  succeedSpinner,
  failSpinner,
} from "../output/spinner.js";
import { logger } from "../utils/logger.js";
import { getGeminiKey, detectRepo } from "../utils/env.js";
import type {
  ProblemClawConfig,
  AnalysisIssue,
  GitHubIssue,
} from "../types/index.js";

export async function runPipeline(config: ProblemClawConfig): Promise<void> {
  const startTime = Date.now();
  const scanPath = process.cwd();

  if (config.json) {
    setJsonMode(true);
  }

  const geminiKey = config.geminiKey ?? getGeminiKey();
  if (!geminiKey) {
    throw new Error(
      [
        "Gemini API key required.",
        "",
        "Options:",
        "  1. Set GEMINI_API_KEY environment variable",
        "  2. Pass --gemini-key flag to problemclaw scan",
        "  3. Add geminiKey to .problemclawrc.json",
      ].join("\n"),
    );
  }

  // Auto-detect repo from git remote if not provided
  const repo = config.repo ?? detectRepo();
  if (repo && !config.repo) {
    logger.info(`Auto-detected repo: ${repo}`);
  }

  // Initialize GitHub client if we have a repo
  const octokit = repo ? createClient(config.githubToken) : null;

  // Step 1: Scan local files
  const spinner = startSpinner("Scanning files...");

  const scanResult = await scanFiles({
    path: scanPath,
    include: config.include,
    exclude: config.exclude,
  });

  if (scanResult.totalFiles === 0) {
    succeedSpinner("No files found to analyze");
    return;
  }

  if (!config.json) {
    reportScanStart(scanPath, repo ?? "(local)", scanResult.totalFiles);
  }

  // Step 2: Chunk files
  updateSpinner?.("Chunking files...");
  const chunks = await chunkFiles(
    scanPath,
    scanResult.files,
    config.chunkSize,
  );
  succeedSpinner(
    `${scanResult.totalFiles} files split into ${chunks.length} chunk(s)`,
  );

  // Step 3: Fetch existing issues for deduplication
  let existingIssues: GitHubIssue[] = [];
  if (octokit && repo) {
    const issueSpinner = startSpinner("Fetching existing GitHub issues...");
    try {
      existingIssues = await fetchExistingIssues(octokit, repo);
      succeedSpinner(`Fetched ${existingIssues.length} existing issues`);
    } catch (error) {
      failSpinner(
        "Could not fetch existing issues, proceeding without deduplication",
      );
      logger.warn(
        "GitHub issue fetch failed:",
        error instanceof Error ? error.message : error,
      );
    }
  }

  const existingTitles = existingIssues.map((i) => i.title);

  // Fetch repo labels for AI-assisted label selection
  let repoLabels: string[] = [];
  if (octokit && repo) {
    repoLabels = await fetchRepoLabels(octokit, repo);
  }

  // Step 4: Analyze chunks with Gemini
  const analyzeSpinner = startSpinner(
    `Analyzing ${chunks.length} chunk(s) with ${config.model}...`,
  );

  const limit = pLimit(config.concurrency);
  const allIssues: AnalysisIssue[] = [];

  const analysisPromises = chunks.map((chunk) =>
    limit(async () => {
      updateSpinner?.(
        `Analyzing chunk ${chunk.chunkIndex + 1}/${chunks.length}...`,
      );
      const result = await analyzeChunk(chunk, existingTitles, {
        geminiKey,
        model: config.model,
        categories: config.categories,
        minSeverity: config.severity,
        repoLabels,
      });
      allIssues.push(...result.issues);
      return result;
    }),
  );

  const analysisResults = await Promise.all(analysisPromises);
  succeedSpinner(
    `Analysis complete: ${allIssues.length} potential issues found`,
  );

  // Step 5: Deduplicate
  const deduplicationResults = deduplicateIssues(
    allIssues,
    existingIssues,
    config.labels,
  );

  const uniqueResults = deduplicationResults.filter((r) => !r.isDuplicate);
  const limitedResults = uniqueResults.slice(0, config.maxIssues);

  if (!config.json) {
    reportIssuesFound(deduplicationResults);
  }

  // Step 6: Create issues (dry run, review, or auto-create)
  const createdIssues: GitHubIssue[] = [];

  if (config.dryRun) {
    if (!config.json) {
      reportDryRun(deduplicationResults);
    }
  } else if (config.review && limitedResults.length > 0) {
    // Interactive review mode: user approves/rejects each issue
    const approved = await reviewIssues(deduplicationResults);

    if (approved.length > 0 && octokit && repo) {
      const createSpinner = startSpinner(
        `Creating ${approved.length} approved issue(s)...`,
      );

      try {
        await ensureLabels(octokit, repo);

        for (const result of approved) {
          const created = await createIssue(octokit, repo, result.issue);
          createdIssues.push(created);
        }

        succeedSpinner(`Created ${createdIssues.length} issue(s)`);
      } catch (error) {
        failSpinner("Failed to create some issues");
        logger.error(
          "Issue creation error:",
          error instanceof Error ? error.message : error,
        );
      }

      if (!config.json) {
        reportCreatedIssues(createdIssues);
      }
    } else if (approved.length > 0 && !repo) {
      logger.warn("No repo detected — cannot create issues. Use --repo or run from a git directory.");
    }
  } else if (limitedResults.length > 0 && octokit && repo) {
    const createSpinner = startSpinner(
      `Creating ${limitedResults.length} GitHub issue(s)...`,
    );

    try {
      await ensureLabels(octokit, repo);

      for (const result of limitedResults) {
        const created = await createIssue(octokit, repo, result.issue);
        createdIssues.push(created);
      }

      succeedSpinner(`Created ${createdIssues.length} issue(s)`);
    } catch (error) {
      failSpinner("Failed to create some issues");
      logger.error(
        "Issue creation error:",
        error instanceof Error ? error.message : error,
      );
    }

    if (!config.json) {
      reportCreatedIssues(createdIssues);
    }
  }

  const durationMs = Date.now() - startTime;

  // Step 7: Report summary
  const stats = {
    filesScanned: scanResult.totalFiles,
    chunksAnalyzed: analysisResults.length,
    issuesFound: allIssues.length,
    issuesCreated: createdIssues.length,
    duplicatesSkipped: deduplicationResults.filter((r) => r.isDuplicate)
      .length,
    durationMs,
  };

  if (config.json) {
    const report = buildJsonReport(deduplicationResults, createdIssues, stats);
    printJsonReport(report);
  } else {
    reportSummary(stats);
  }
}
