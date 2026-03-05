import type { Command } from "commander";
import { writeFile } from "fs/promises";
import { existsSync } from "fs";
import chalk from "chalk";

const DEFAULT_CONFIG = {
  repo: "owner/repo",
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

      await writeFile(
        configPath,
        JSON.stringify(DEFAULT_CONFIG, null, 2) + "\n",
      );

      console.log(chalk.green(`Created ${configPath}`));
      console.log();
      console.log("Next steps:");
      console.log(`  1. Edit ${chalk.cyan(configPath)} with your repo`);
      console.log(
        `  2. Set ${chalk.cyan("GEMINI_API_KEY")} environment variable`,
      );
      console.log(
        `  3. Run ${chalk.cyan("problemclaw scan")} to analyze your codebase`,
      );
    });
}
