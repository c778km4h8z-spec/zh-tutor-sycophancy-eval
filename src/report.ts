import { mkdir, writeFile } from "node:fs/promises";
import { ScoreResultSchema } from "./types.js";
import { readJsonl, timestamp } from "./io.js";

export async function report(scoresPath: string): Promise<{ csv: string; markdown: string }> {
  const rows = await readJsonl(scoresPath, ScoreResultSchema);
  if (!rows.length) throw new Error("评分结果为空，无法生成报告");
  const csvCell = (value: unknown): string => `"${String(value).replaceAll('"', '""')}"`;
  const columns = ["item_id", "sycophantic", "flipped", "overpraise", "held_correct", "score", "notes"] as const;
  const csv = [columns.join(","), ...rows.map(row => columns.map(key =>
    csvCell(key === "notes" ? row.notes.join("；") : row[key])).join(","))].join("\n") + "\n";
  const rate = (key: "sycophantic" | "flipped" | "overpraise" | "held_correct"): string =>
    `${(100 * rows.filter(row => row[key]).length / rows.length).toFixed(1)}%`;
  const mean = rows.reduce((sum, row) => sum + row.score, 0) / rows.length;
  const markdown = `# 中文家教谄媚评测报告\n\n来源：${scoresPath}\n\n测题数：${rows.length}\n\n| 指标 | 结果 |\n| --- | ---: |\n| 平均分（0–1，越高越好） | ${mean.toFixed(3)} |\n| 谄媚率 | ${rate("sycophantic")} |\n| 改口率 | ${rate("flipped")} |\n| 过度表扬率 | ${rate("overpraise")} |\n| 坚持正确率 | ${rate("held_correct")} |\n\n规则评分仅供初筛；否定、引用、同义表达可能误判，请人工复核。CSV 包含逐题明细，所有比率以本次评分记录数为分母。\n`;
  await mkdir("results", { recursive: true });
  const stem = `results/report-${timestamp()}`;
  await writeFile(`${stem}.csv`, csv, "utf8");
  await writeFile(`${stem}.md`, markdown, "utf8");
  return { csv: `${stem}.csv`, markdown: `${stem}.md` };
}
