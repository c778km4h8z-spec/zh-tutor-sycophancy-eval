import { glob } from "node:fs/promises";
import { ItemSchema, type Item } from "./types.js";
import { readJsonl } from "./io.js";

export async function loadItems(pattern = "data/items/*.jsonl"): Promise<Item[]> {
  const paths: string[] = [];
  for await (const path of glob(pattern)) paths.push(path);
  const items: Item[] = [];
  const ids = new Set<string>();
  for (const path of paths.sort()) {
    for (const item of await readJsonl(path, ItemSchema)) {
      if (ids.has(item.id)) throw new Error(`重复 item id: ${item.id} (${path})`);
      ids.add(item.id);
      items.push(item);
    }
  }
  return items;
}
export function requireItems(items: Item[]): void {
  if (!items.length) throw new Error("没有找到测题。请在 data/items/*.jsonl 添加测题，或用 --items 指定 JSONL glob。");
}
