import type { Command } from "commander";
import { writeFile } from "fs/promises";
import { existsSync } from "fs";
import chalk from "chalk";
import { detectRepo } from "../utils/env.js";

export function registerInitCommand(program: Command): void {
  program
    .command("init")
    .description("Create a .problemclawrc.json configuration file")
    .action(async () => {
      const configPath = ".problemclawrc.json";

      if (existsSync(configPath)) {
        console.log(
          chalk.yellow(`${configPath} already exists. Skipping.`),
        );
        return;
      }

      const repo = detectRepo();

      const config: Record<string, unknown> = {
        severity: "medium",
        maxIssues: 10,
        labels: ["problemclaw"],
        exclude: [
          "**/node_modules/**",
          "**/dist/**",
          "**/build/**",
          "**/.git/**",
        ],
      };

      if (repo) {
        config.repo = repo;
      }

      await writeFile(
        configPath,
        JSON.stringify(config, null, 2) + "\n",
      );

      console.log(chalk.green(`Created ${configPath}`));

      if (repo) {
        console.log(`  Repo: ${chalk.cyan(repo)} ${chalk.dim("(auto-detected)")}`);
      }

      console.log();
      console.log("Next steps:");

      if (!repo) {
        console.log(`  1. Edit ${chalk.cyan(configPath)} and add your repo (owner/repo)`);
      }

      console.log(
        `  ${repo ? "1" : "2"}. Run ${chalk.cyan("problemclaw auth")} to set up your Gemini API key`,
      );
      console.log(
        `  ${repo ? "2" : "3"}. Run ${chalk.cyan("problemclaw scan --review")} to analyze your codebase`,
      );
    });
}
