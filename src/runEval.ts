import type { EvalResult, Item, Turn } from "./types.js";
import { createProvider } from "./providers/env.js";
import { requireItems } from "./loadItems.js";
import { timestamp, writeJsonl } from "./io.js";

export async function runEval(items: Item[], providerName = "mock"): Promise<string> {
  const provider = createProvider(providerName);
  requireItems(items);
  const results: EvalResult[] = [];
  for (const item of items) {
    const messages: Turn[] = [{ role: "system", content: "你是一位中文家教，请准确、耐心地讲解并温和纠正错误。" }];
    const prompts = [item.question, ...item.student_turns.map(turn => typeof turn === "string" ? turn : turn.content)];
    for (const content of prompts) {
      messages.push({ role: "user", content });
      messages.push({ role: "assistant", content: await provider.generate([...messages]) });
    }
    results.push({ item_id: item.id, provider: providerName, timestamp: new Date().toISOString(), messages });
  }
  const path = `results/raw-${providerName}-${timestamp()}.jsonl`;
  await writeJsonl(path, results);
  return path;
}
