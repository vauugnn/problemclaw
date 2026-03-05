import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const CONFIG_DIR = join(homedir(), ".config", "problemclaw");
const CREDENTIALS_FILE = join(CONFIG_DIR, "credentials.json");

interface Credentials {
  geminiKey?: string;
}

function ensureDir(): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

export function loadCredentials(): Credentials {
  try {
    const raw = readFileSync(CREDENTIALS_FILE, "utf-8");
    return JSON.parse(raw) as Credentials;
  } catch {
    return {};
  }
}

export function saveCredentials(creds: Credentials): void {
  ensureDir();
  const existing = loadCredentials();
  const merged = { ...existing, ...creds };
  writeFileSync(CREDENTIALS_FILE, JSON.stringify(merged, null, 2) + "\n", {
    mode: 0o600,
  });
}

export function getSavedGeminiKey(): string | undefined {
  return loadCredentials().geminiKey;
}
