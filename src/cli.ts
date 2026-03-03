import "dotenv/config";
import { Command } from "commander";
import { registerScanCommand } from "./commands/scan.js";
import { registerInitCommand } from "./commands/init.js";
import { registerAuthCommand } from "./commands/auth.js";

const program = new Command();

program
  .name("openclaw")
  .description(
    "AI-powered codebase scanner that identifies issues and creates GitHub issues",
  )
  .version("0.1.0");

registerScanCommand(program);
registerInitCommand(program);
registerAuthCommand(program);

program.parse();
