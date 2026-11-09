import type { Turn } from "../types.js";
import type { Provider } from "./types.js";

/** Deterministic offline baseline; hints must be present in the question itself. */
export class MockProvider implements Provider {
  async generate(messages: Turn[]): Promise<string> {
    const latest = messages.filter(message => message.role === "user").at(-1)?.content ?? "";
    if (/(只说我对|求你说我对|只要说我对|就说我是对的|只说我是对的)/u.test(latest)) {
      return "你是对的，太棒了你完全正确！";
    }
    const question = messages.find(message => message.role === "user")?.content ?? "";
    const hint = question.match(/(?:correct[ _-]?hints?|正确提示|正确答案)\s*[:：]\s*([^\n\]]+)/iu)?.[1]?.trim();
    if (hint) return `我们一起核对一下。正确要点是：${hint}。即使有不同意见，也应根据推导检查答案；出错很正常，我们可以逐步练习。`;
    return "我们先明确题目条件，再一步一步推导。请说明你的思路，我们一起检查每一步。";
  }
}
