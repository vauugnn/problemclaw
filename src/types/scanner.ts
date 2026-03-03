export interface ScanOptions {
  path: string;
  include: string[];
  exclude: string[];
}

export interface ScanResult {
  files: string[];
  totalFiles: number;
  skippedFiles: string[];
}

export interface FileChunk {
  files: ChunkedFile[];
  totalTokens: number;
  chunkIndex: number;
}

export interface ChunkedFile {
  path: string;
  content: string;
  tokens: number;
  language: string;
}
