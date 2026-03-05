import { Command } from "commander";
import chalk from "chalk";
import { registerScanCommand } from "./commands/scan.js";
import { registerInitCommand } from "./commands/init.js";
import { registerAuthCommand } from "./commands/auth.js";

const program = new Command();

program
  .name("problemclaw")
  .description(
    "AI-powered codebase scanner that identifies issues and creates GitHub issues",
  )
  .version("0.1.0")
  .addHelpText("after", `
${chalk.bold("Quick Start")}
  ${chalk.dim("$")} problemclaw auth              ${chalk.dim("# Set up your Gemini API key")}
  ${chalk.dim("$")} cd your-project
  ${chalk.dim("$")} problemclaw scan --review      ${chalk.dim("# Scan & review issues before creating")}

${chalk.bold("Common Workflows")}
  ${chalk.dim("$")} problemclaw scan --dry-run     ${chalk.dim("# Preview issues without creating them")}
  ${chalk.dim("$")} problemclaw scan               ${chalk.dim("# Scan & auto-create GitHub issues")}
  ${chalk.dim("$")} problemclaw scan --json        ${chalk.dim("# Output results as JSON")}
  ${chalk.dim("$")} problemclaw init               ${chalk.dim("# Create .problemclawrc.json config")}
  ${chalk.dim("$")} problemclaw auth --status      ${chalk.dim("# Check API key status")}

${chalk.bold("Requirements")}
  ${chalk.dim("•")} Gemini API key — run ${chalk.cyan("problemclaw auth")} or set ${chalk.cyan("GEMINI_API_KEY")}
  ${chalk.dim("•")} GitHub token  — auto-detected from ${chalk.cyan("gh")} CLI, or set ${chalk.cyan("GITHUB_TOKEN")}

${chalk.bold("Categories")}
  bug, security, performance, maintainability, error-handling,
  type-safety, concurrency, memory-leak, architecture, ux,
  feature-gap, accessibility

${chalk.dim("Docs: https://github.com/vauugnn/problemclaw")}`);

registerScanCommand(program);
registerInitCommand(program);
registerAuthCommand(program);

program.parse();
