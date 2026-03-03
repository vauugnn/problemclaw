import pLimit from "p-limit";
import { scanFiles } from "./scanner.js";
import { chunkFiles } from "./chunker.js";
import { analyzeChunk } from "./analyzer.js";
import { deduplicateIssues } from "./deduplicator.js";
import { createClient } from "../github/client.js";
import { fetchExistingIssues, createIssue } from "../github/issues.js";
import { ensureLabels } from "../github/labels.js";
import {
  reportScanStart,
  reportIssuesFound,
  reportCreatedIssues,
  reportDryRun,
  reportSummary,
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
import { getGeminiKey } from "../utils/env.js";
import type {
  OpenClawConfig,
  AnalysisIssue,
  GitHubIssue,
  DeduplicationResult,
} from "../types/index.js";

export async function runPipeline(config: OpenClawConfig): Promise<void> {
  const startTime = Date.now();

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
        "  2. Pass --gemini-key flag to openclaw scan",
        "  3. Add geminiKey to .openclawrc.json",
      ].join("\n"),
    );
  }

  // Step 1: Initialize GitHub client
  const octokit = createClient(config.githubToken);

  // Step 2: Scan files
  const spinner = startSpinner("Scanning files...");

  const scanResult = await scanFiles({
    path: process.cwd(),
    include: config.include,
    exclude: config.exclude,
  });

  if (scanResult.totalFiles === 0) {
    succeedSpinner("No files found to analyze");
    return;
  }

  if (!config.json) {
    reportScanStart(process.cwd(), config.repo, scanResult.totalFiles);
  }

  // Step 3: Chunk files
  updateSpinner?.("Chunking files...");
  const chunks = await chunkFiles(
    process.cwd(),
    scanResult.files,
    config.chunkSize,
  );
  succeedSpinner(`${scanResult.totalFiles} files split into ${chunks.length} chunk(s)`);

  // Step 4: Fetch existing issues
  const issueSpinner = startSpinner("Fetching existing GitHub issues...");
  let existingIssues: GitHubIssue[] = [];
  try {
    existingIssues = await fetchExistingIssues(octokit, config.repo);
    succeedSpinner(`Fetched ${existingIssues.length} existing issues`);
  } catch (error) {
    failSpinner("Could not fetch existing issues, proceeding without deduplication");
    logger.warn(
      "GitHub issue fetch failed:",
      error instanceof Error ? error.message : error,
    );
  }

  const existingTitles = existingIssues.map((i) => i.title);

  // Step 5: Analyze chunks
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
      });
      allIssues.push(...result.issues);
      return result;
    }),
  );

  const analysisResults = await Promise.all(analysisPromises);
  succeedSpinner(
    `Analysis complete: ${allIssues.length} potential issues found`,
  );

  // Step 6: Deduplicate
  const deduplicationResults = deduplicateIssues(
    allIssues,
    existingIssues,
    config.labels,
  );

  const uniqueResults = deduplicationResults.filter((r) => !r.isDuplicate);

  // Apply maxIssues limit
  const limitedResults = uniqueResults.slice(0, config.maxIssues);

  if (!config.json) {
    reportIssuesFound(deduplicationResults);
  }

  // Step 7: Create issues (or dry run)
  const createdIssues: GitHubIssue[] = [];

  if (config.dryRun) {
    if (!config.json) {
      reportDryRun(deduplicationResults);
    }
  } else if (limitedResults.length > 0) {
    const createSpinner = startSpinner(
      `Creating ${limitedResults.length} GitHub issue(s)...`,
    );

    try {
      await ensureLabels(octokit, config.repo);

      for (const result of limitedResults) {
        const created = await createIssue(
          octokit,
          config.repo,
          result.issue,
        );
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

  // Step 8: Report summary
  const stats = {
    filesScanned: scanResult.totalFiles,
    chunksAnalyzed: analysisResults.length,
    issuesFound: allIssues.length,
    issuesCreated: createdIssues.length,
    duplicatesSkipped: deduplicationResults.filter((r) => r.isDuplicate).length,
    durationMs,
  };

  if (config.json) {
    const report = buildJsonReport(
      deduplicationResults,
      createdIssues,
      stats,
    );
    printJsonReport(report);
  } else {
    reportSummary(stats);
  }
}
