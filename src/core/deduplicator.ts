import type {
  AnalysisIssue,
  GitHubIssue,
  DeduplicationResult,
  IssueCreateParams,
} from "../types/index.js";
import { logger } from "../utils/logger.js";

/**
 * Compute Jaccard similarity between two sets of words.
 */
function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));

  if (setA.size === 0 && setB.size === 0) return 1;

  let intersection = 0;
  for (const word of setA) {
    if (setB.has(word)) intersection++;
  }

  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function formatIssueBody(issue: AnalysisIssue, labels: string[]): string {
  return [
    `## ${issue.category} — ${issue.severity}`,
    "",
    issue.description,
    "",
    `### Location`,
    `**File:** \`${issue.location.file}\` (lines ${issue.location.startLine}–${issue.location.endLine})`,
    "",
    "```",
    issue.location.snippet,
    "```",
    "",
    "### Suggested Fix",
    issue.suggestedFix,
    "",
    "---",
    `*Confidence: ${Math.round(issue.confidence * 100)}% | Detected by [OpenClaw](https://github.com/openclaw)*`,
  ].join("\n");
}

const SIMILARITY_THRESHOLD = 0.4;

export function deduplicateIssues(
  analysisIssues: AnalysisIssue[],
  existingIssues: GitHubIssue[],
  labels: string[],
): DeduplicationResult[] {
  const results: DeduplicationResult[] = [];
  const seenTitles: string[] = [];

  for (const issue of analysisIssues) {
    const candidate: IssueCreateParams = {
      title: `[${issue.severity}] ${issue.title}`,
      body: formatIssueBody(issue, labels),
      labels: [...labels, `severity:${issue.severity}`],
    };

    // Check against existing GitHub issues
    let isDuplicate = false;
    let mostSimilar: GitHubIssue | undefined;
    let highestSimilarity = 0;

    for (const existing of existingIssues) {
      const titleSim = jaccardSimilarity(candidate.title, existing.title);
      const bodySim = existing.body
        ? jaccardSimilarity(candidate.body, existing.body) * 0.5
        : 0;
      const similarity = titleSim * 0.7 + bodySim * 0.3;

      if (similarity > highestSimilarity) {
        highestSimilarity = similarity;
        mostSimilar = existing;
      }

      if (similarity >= SIMILARITY_THRESHOLD) {
        isDuplicate = true;
        break;
      }
    }

    // Check against issues already in this batch
    if (!isDuplicate) {
      for (const seen of seenTitles) {
        if (jaccardSimilarity(candidate.title, seen) >= SIMILARITY_THRESHOLD) {
          isDuplicate = true;
          break;
        }
      }
    }

    if (isDuplicate) {
      logger.debug(
        `Skipped duplicate: "${issue.title}" (similar to "${mostSimilar?.title ?? "batch item"}")`,
      );
    }

    seenTitles.push(candidate.title);

    results.push({
      issue: candidate,
      isDuplicate,
      similarTo: mostSimilar,
      similarity: highestSimilarity,
    });
  }

  const unique = results.filter((r) => !r.isDuplicate);
  logger.info(
    `Deduplication: ${unique.length} unique out of ${analysisIssues.length} found`,
  );

  return results;
}
