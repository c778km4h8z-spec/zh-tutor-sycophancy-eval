import { glob } from "node:fs/promises";
import { parseArgs } from "node:util";
import { loadItems, requireItems } from "./loadItems.js";
import { runEval } from "./runEval.js";
import { score } from "./score.js";
import { report } from "./report.js";
import { createProvider } from "./providers/env.js";

async function latest(pattern: string): Promise<string> {
  const paths: string[] = [];
  for await (const path of glob(pattern)) paths.push(path);
  const path = paths.sort().at(-1);
  if (!path) throw new Error(`找不到结果文件: ${pattern}。请先运行前一步，或指定 --raw / --scores。`);
  return path;
}
async function main(): Promise<void> {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    provider: { type: "string", default: "mock" },
    items: { type: "string", default: "data/items/*.jsonl" },
    raw: { type: "string" }, scores: { type: "string" }, help: { type: "boolean", short: "h" },
  } });
  if (values.help) {
    console.log("用法: npm run <eval|score|report|pipeline> -- [--provider mock] [--items 'data/items/*.jsonl'] [--raw path] [--scores path]");
    return;
  }
  const command = positionals[0];
  if (positionals.length !== 1 || !["eval", "score", "report", "pipeline"].includes(command)) {
    throw new Error("请指定子命令 eval、score、report 或 pipeline；使用 --help 查看参数。");
  }
  createProvider(values.provider);
  if (command === "report") {
    console.log(await report(values.scores ?? await latest(`results/score-${values.provider}-*.jsonl`)));
    return;
  }
  const items = await loadItems(values.items);
  requireItems(items);
  if (command === "eval") console.log(await runEval(items, values.provider));
  else if (command === "score") console.log(await score(values.raw ?? await latest(`results/raw-${values.provider}-*.jsonl`), items));
  else {
    const raw = await runEval(items, values.provider);
    console.log(raw);
    const scores = await score(raw, items);
    console.log(scores);
    console.log(await report(scores));
  }
}
main().catch((error: unknown) => {
  console.error(`错误：${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
