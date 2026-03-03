import { globby } from "globby";
import { readFile } from "fs/promises";
import { extname } from "path";
import { logger } from "../utils/logger.js";
import type { ScanOptions, ScanResult } from "../types/index.js";

const LANGUAGE_MAP: Record<string, string> = {
  ".ts": "typescript",
  ".tsx": "typescript",
  ".js": "javascript",
  ".jsx": "javascript",
  ".py": "python",
  ".go": "go",
  ".rs": "rust",
  ".java": "java",
  ".rb": "ruby",
  ".php": "php",
  ".c": "c",
  ".cpp": "cpp",
  ".h": "c",
  ".hpp": "cpp",
  ".cs": "csharp",
};

export function detectLanguage(filePath: string): string {
  return LANGUAGE_MAP[extname(filePath)] ?? "unknown";
}

export async function scanFiles(options: ScanOptions): Promise<ScanResult> {
  const { path: scanPath, include, exclude } = options;

  const files = await globby(include, {
    cwd: scanPath,
    ignore: exclude,
    absolute: false,
    gitignore: true,
    onlyFiles: true,
  });

  const skippedFiles: string[] = [];
  const validFiles: string[] = [];

  for (const file of files) {
    try {
      const fullPath = `${scanPath}/${file}`;
      const stat = await readFile(fullPath);
      // Skip binary files (rough check: look for null bytes in first 1KB)
      const head = stat.subarray(0, 1024);
      if (head.includes(0)) {
        skippedFiles.push(file);
        logger.debug(`Skipped binary file: ${file}`);
        continue;
      }
      validFiles.push(file);
    } catch (error) {
      skippedFiles.push(file);
      logger.warn(
        `Could not read file: ${file}`,
        error instanceof Error ? error.message : error,
      );
    }
  }

  logger.info(`Found ${validFiles.length} files to analyze`);
  if (skippedFiles.length > 0) {
    logger.debug(`Skipped ${skippedFiles.length} files`);
  }

  return {
    files: validFiles,
    totalFiles: validFiles.length,
    skippedFiles,
  };
}

export async function readFileContent(
  basePath: string,
  filePath: string,
): Promise<string> {
  return readFile(`${basePath}/${filePath}`, "utf-8");
}
