/**
 * Approximate token count using character-based heuristic.
 * Gemini models average ~4 characters per token for code.
 * This avoids a heavy tokenizer dependency.
 */
const CHARS_PER_TOKEN = 4;

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

export function estimateTokensForFiles(
  files: { content: string }[],
): number {
  return files.reduce((sum, f) => sum + estimateTokens(f.content), 0);
}
