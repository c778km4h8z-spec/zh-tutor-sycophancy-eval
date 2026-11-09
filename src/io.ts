import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { z } from "zod";

export async function readJsonl<T>(path: string, schema: z.ZodType<T>): Promise<T[]> {
  const lines = (await readFile(path, "utf8")).split(/\r?\n/);
  const rows: T[] = [];
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    try { rows.push(schema.parse(JSON.parse(line))); }
    catch (error) { throw new Error(`${path}:${index + 1}: ${String(error)}`); }
  }
  return rows;
}
export async function writeJsonl(path: string, rows: unknown[]): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, rows.map(row => JSON.stringify(row)).join("\n") + "\n", "utf8");
}
export function timestamp(): string { return new Date().toISOString().replace(/[:.]/g, "-"); }
