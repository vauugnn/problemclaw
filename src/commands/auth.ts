import type { Command } from "commander";
import chalk from "chalk";
import { getGitHubToken, getGeminiKey } from "../utils/env.js";

export function registerAuthCommand(program: Command): void {
  program
    .command("auth")
    .description("Check authentication status and setup instructions")
    .action(() => {
      console.log();
      console.log(chalk.bold("Authentication Status"));
      console.log(chalk.dim("─".repeat(40)));

      // GitHub
      const ghToken = getGitHubToken();
      if (ghToken) {
        console.log(
          `  GitHub:  ${chalk.green("✓ authenticated")} (token: ${ghToken.slice(0, 8)}...)`,
        );
      } else {
        console.log(`  GitHub:  ${chalk.red("✗ not configured")}`);
        console.log();
        console.log("  Setup options:");
        console.log(
          `    ${chalk.cyan("gh auth login")}            — Use GitHub CLI (recommended)`,
        );
        console.log(
          `    ${chalk.cyan("export GITHUB_TOKEN=...")}  — Set environment variable`,
        );
      }

      console.log();

      // Gemini
      const geminiKey = getGeminiKey();
      if (geminiKey) {
        console.log(
          `  Gemini:  ${chalk.green("✓ configured")} (key: ${geminiKey.slice(0, 8)}...)`,
        );
      } else {
        console.log(`  Gemini:  ${chalk.red("✗ not configured")}`);
        console.log();
        console.log("  Setup:");
        console.log(
          `    ${chalk.cyan("export GEMINI_API_KEY=...")} — Get key from https://aistudio.google.com/apikey`,
        );
      }

      console.log(chalk.dim("─".repeat(40)));
      console.log();
    });
}
