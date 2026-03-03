import { cosmiconfig } from "cosmiconfig";
import { validatePartialConfig } from "./schema.js";
import { DEFAULT_CONFIG } from "./defaults.js";
import type { OpenClawConfig, PartialConfig } from "../types/index.js";

const MODULE_NAME = "openclaw";

const explorer = cosmiconfig(MODULE_NAME, {
  searchPlaces: [
    `.${MODULE_NAME}rc.json`,
    `.${MODULE_NAME}rc.yaml`,
    `.${MODULE_NAME}rc.yml`,
    `.${MODULE_NAME}rc.js`,
    `.${MODULE_NAME}rc.cjs`,
    `${MODULE_NAME}.config.js`,
    `${MODULE_NAME}.config.cjs`,
    `${MODULE_NAME}.config.ts`,
  ],
});

export async function loadConfigFile(
  searchFrom?: string,
): Promise<PartialConfig> {
  const result = await explorer.search(searchFrom);
  if (!result || result.isEmpty) {
    return {};
  }
  return validatePartialConfig(result.config);
}

export function mergeConfig(
  fileConfig: PartialConfig,
  cliConfig: PartialConfig,
): OpenClawConfig {
  const merged = {
    ...DEFAULT_CONFIG,
    ...fileConfig,
    ...cliConfig,
  };

  if (!merged.repo) {
    throw new Error(
      "Repository is required. Use --repo owner/repo or set it in .openclawrc.json",
    );
  }

  return merged as OpenClawConfig;
}
