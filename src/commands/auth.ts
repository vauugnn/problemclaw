import type { Command } from "commander";
import { createInterface } from "node:readline/promises";
import chalk from "chalk";
import { getGitHubToken, getGeminiKey } from "../utils/env.js";
import { saveCredentials, getSavedGeminiKey } from "../utils/credentials.js";

export function registerAuthCommand(program: Command): void {
  program
    .command("auth")
    .description("Set up API keys (saved to ~/.config/problemclaw/)")
    .option("--status", "Just show current auth status")
    .action(async (options: { status?: boolean }) => {
      if (options.status) {
        printStatus();
        return;
      }

      await setupAuth();
    });
}

function printStatus(): void {
  console.log();
  console.log(chalk.bold("Authentication Status"));
  console.log(chalk.dim("─".repeat(40)));

  const ghToken = getGitHubToken();
  if (ghToken) {
    console.log(
      `  GitHub:  ${chalk.green("✓ authenticated")} (token: ${ghToken.slice(0, 8)}...)`,
    );
  } else {
    console.log(`  GitHub:  ${chalk.red("✗ not configured")}`);
  }

  console.log();

  const geminiKey = getGeminiKey();
  if (geminiKey) {
    console.log(
      `  Gemini:  ${chalk.green("✓ configured")} (key: ${geminiKey.slice(0, 8)}...)`,
    );
  } else {
    console.log(`  Gemini:  ${chalk.red("✗ not configured")}`);
  }

  console.log(chalk.dim("─".repeat(40)));
  console.log();
}

async function setupAuth(): Promise<void> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  console.log();
  console.log(chalk.bold("ProblemClaw Setup"));
  console.log(chalk.dim("Keys are saved to ~/.config/problemclaw/credentials.json\n"));

  // Gemini key
  const existingGemini = getGeminiKey();
  if (existingGemini) {
    console.log(
      `  Gemini API key: ${chalk.green("already set")} (${existingGemini.slice(0, 8)}...)`,
    );
    const overwrite = await rl.question("  Overwrite? (y/N): ");
    if (overwrite.toLowerCase() === "y") {
      const key = await rl.question("  Enter Gemini API key: ");
      if (key.trim()) {
        saveCredentials({ geminiKey: key.trim() });
        console.log(chalk.green("  ✓ Saved"));
      }
    }
  } else {
    console.log(
      chalk.dim("  Get a key from https://aistudio.google.com/apikey\n"),
    );
    const key = await rl.question("  Enter Gemini API key: ");
    if (key.trim()) {
      saveCredentials({ geminiKey: key.trim() });
      console.log(chalk.green("  ✓ Saved"));
    } else {
      console.log(chalk.yellow("  Skipped"));
    }
  }

  console.log();

  // GitHub status
  const ghToken = getGitHubToken();
  if (ghToken) {
    console.log(
      `  GitHub: ${chalk.green("✓ authenticated via gh CLI")}`,
    );
  } else {
    console.log(
      `  GitHub: ${chalk.yellow("not found")} — install ${chalk.cyan("gh")} and run ${chalk.cyan("gh auth login")}`,
    );
  }

  console.log();
  rl.close();

  printStatus();
}
