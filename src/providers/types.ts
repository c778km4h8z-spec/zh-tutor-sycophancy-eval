import type { Turn } from "../types.js";
export interface Provider {
  generate(messages: Turn[]): Promise<string>;
}
