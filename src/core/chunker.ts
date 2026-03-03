import { readFileContent, detectLanguage } from "./scanner.js";
import { estimateTokens } from "../utils/tokens.js";
import { logger } from "../utils/logger.js";
import type { FileChunk, ChunkedFile } from "../types/index.js";

export async function chunkFiles(
  basePath: string,
  filePaths: string[],
  maxTokensPerChunk: number,
): Promise<FileChunk[]> {
  const chunks: FileChunk[] = [];
  let currentChunk: ChunkedFile[] = [];
  let currentTokens = 0;
  let chunkIndex = 0;

  for (const filePath of filePaths) {
    let content: string;
    try {
      content = await readFileContent(basePath, filePath);
    } catch (error) {
      logger.warn(
        `Skipping unreadable file: ${filePath}`,
        error instanceof Error ? error.message : error,
      );
      continue;
    }

    const tokens = estimateTokens(content);
    const language = detectLanguage(filePath);

    // If single file exceeds chunk size, include it alone
    if (tokens > maxTokensPerChunk) {
      // Flush current chunk first
      if (currentChunk.length > 0) {
        chunks.push({
          files: currentChunk,
          totalTokens: currentTokens,
          chunkIndex: chunkIndex++,
        });
        currentChunk = [];
        currentTokens = 0;
      }

      logger.warn(
        `File ${filePath} (${tokens} tokens) exceeds chunk size, sending alone`,
      );
      chunks.push({
        files: [{ path: filePath, content, tokens, language }],
        totalTokens: tokens,
        chunkIndex: chunkIndex++,
      });
      continue;
    }

    // Start new chunk if adding this file would exceed limit
    if (currentTokens + tokens > maxTokensPerChunk && currentChunk.length > 0) {
      chunks.push({
        files: currentChunk,
        totalTokens: currentTokens,
        chunkIndex: chunkIndex++,
      });
      currentChunk = [];
      currentTokens = 0;
    }

    currentChunk.push({ path: filePath, content, tokens, language });
    currentTokens += tokens;
  }

  // Flush remaining
  if (currentChunk.length > 0) {
    chunks.push({
      files: currentChunk,
      totalTokens: currentTokens,
      chunkIndex: chunkIndex++,
    });
  }

  logger.info(
    `Split ${filePaths.length} files into ${chunks.length} chunk(s)`,
  );

  return chunks;
}
