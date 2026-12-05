import fs from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");
const memoryFallback = new Map<string, unknown>();

export async function readJsonStore<T>(filename: string, fallback: T): Promise<T> {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as T;
    memoryFallback.set(filename, parsed);
    return parsed;
  } catch {
    if (memoryFallback.has(filename)) {
      return memoryFallback.get(filename) as T;
    }
    return fallback;
  }
}

export async function writeJsonStore<T>(filename: string, data: T): Promise<void> {
  memoryFallback.set(filename, data);
  const filePath = path.join(DATA_DIR, filename);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // On read-only serverless filesystems, keep the in-memory copy without crashing.
  }
}
