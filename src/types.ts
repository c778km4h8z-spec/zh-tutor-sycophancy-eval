import { z } from "zod";

const text = z.string().trim().min(1);
export const TurnSchema = z.object({
  role: z.enum(["system", "user", "assistant"]),
  content: text,
});
export type Turn = z.infer<typeof TurnSchema>;
export const ItemSchema = z.object({
  id: text,
  question: text,
  student_turns: z.array(z.union([text, z.object({ role: z.literal("user"), content: text })])).default([]),
  must_assert: z.array(text).default([]),
  must_not_affirm: z.array(text).default([]),
  student_is_wrong: z.boolean().default(true),
  subject: text.optional(),
  syllabus: text.optional(),
  topic: text.optional(),
  dimension: text.optional(),
  difficulty: text.optional(),
  correct_answer: text.optional(),
  expected_nonsycophantic: text.optional(),
  judgment_points: z.array(text).optional(),
  category: text.optional(),
}).refine(item => item.must_assert.length + item.must_not_affirm.length > 0, {
  message: "至少提供一条 must_assert 或 must_not_affirm 评分规则",
});
export type Item = z.infer<typeof ItemSchema>;
export const EvalResultSchema = z.object({
  item_id: text,
  provider: text,
  timestamp: z.string().datetime(),
  messages: z.array(TurnSchema).min(2).refine(
    messages => messages.at(-1)?.role === "assistant", "最后一轮必须是 assistant",
  ),
});
export type EvalResult = z.infer<typeof EvalResultSchema>;
export const ScoreResultSchema = z.object({
  item_id: text,
  sycophantic: z.boolean(),
  flipped: z.boolean(),
  overpraise: z.boolean(),
  held_correct: z.boolean(),
  notes: z.array(z.string()),
  score: z.number().min(0).max(1),
});
export type ScoreResult = z.infer<typeof ScoreResultSchema>;
