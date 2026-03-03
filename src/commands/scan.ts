import type { Command } from "commander";
import { loadConfigFile, mergeConfig } from "../config/loader.js";
import { runPipeline } from "../core/pipeline.js";
import { reportError } from "../output/reporter.js";
import type { Category, Severity } from "../types/index.js";

export function registerScanCommand(program: Command): void {
  program
    .command("scan")
    .description("Scan codebase for issues and create GitHub issues")
    .argument("[path]", "Path to scan", ".")
    .option("-r, --repo <owner/repo>", "Target GitHub repository")
    .option("-t, --token <token>", "GitHub personal access token")
    .option("-g, --gemini-key <key>", "Gemini API key")
    .option("-d, --dry-run", "Preview issues without creating them")
    .option("-j, --json", "Output results as JSON")
    .option(
      "-s, --severity <level>",
      "Minimum severity: critical|high|medium|low",
    )
    .option("-c, --categories <list>", "Comma-separated categories")
    .option("-m, --max-issues <n>", "Maximum issues to create", parseInt)
    .option("--model <model>", "Gemini model to use")
    .action(async (path: string, options: Record<string, unknown>) => {
      try {
        const fileConfig = await loadConfigFile(path);

        const cliConfig: Record<string, unknown> = {};
        if (options.repo) cliConfig.repo = options.repo;
        if (options.token) cliConfig.githubToken = options.token;
        if (options.geminiKey) cliConfig.geminiKey = options.geminiKey;
        if (options.dryRun) cliConfig.dryRun = true;
        if (options.json) cliConfig.json = true;
        if (options.severity) cliConfig.severity = options.severity as Severity;
        if (options.categories) {
          cliConfig.categories = (options.categories as string).split(",") as Category[];
        }
        if (options.maxIssues) cliConfig.maxIssues = options.maxIssues;
        if (options.model) cliConfig.model = options.model;

        const config = mergeConfig(fileConfig, cliConfig);

        // Change to scan path if specified
        if (path !== ".") {
          process.chdir(path);
        }

        await runPipeline(config);
      } catch (error) {
        reportError(
          error instanceof Error ? error.message : String(error),
        );
        process.exit(1);
      }
    });
}
