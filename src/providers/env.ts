import { MockProvider } from "./mock.js";
import type { Provider } from "./types.js";

export function createProvider(name: string): Provider {
  if (name === "mock") return new MockProvider();
  if (["openai", "anthropic", "deepseek"].includes(name)) {
    throw new Error("未启用：需 Albert 批准且配置环境变量；密钥只读 process.env，绝不写死");
  }
  throw new Error(`未知 provider: ${name}`);
}
