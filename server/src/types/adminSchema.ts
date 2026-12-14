import { z } from "zod";

const idString = z.string().regex(/^\d+$/, "Invalid id");

export const idParamsSchema = z.object({
  id: idString,
});

export const topicIdParamsSchema = z.object({
  topicId: idString,
});

export const createTopicSchema = z.object({
  name: z.string()
    .trim()
    .min(1)
    .max(64)
});

export type TopicInput = z.infer<typeof createTopicSchema>;

export const updateTopicSchema = z.object({
  name: z.string()
    .trim()
    .min(1)
    .max(64)
    .optional(),
  is_active: z.boolean()
    .optional()
})
  .refine((d) => d.name !== undefined || d.is_active !== undefined, {
    message: "Nothing to update",
  });

export type TopicUpdate = z.infer<typeof updateTopicSchema>;

const optionInputSchema = z.object({
  label: z.string()
    .trim()
    .min(1, "Options can't be blank")
    .max(200, "Options must be 200 characters or less"),
  is_correct: z.boolean()
});

export const createQuestionSchema = z.object({
  prompt: z.string()
    .trim()
    .min(1, "Question can't be empty")
    .max(500, "Question must be 500 characters or less"),
  explanation: z.string()
    .trim()
    .min(1)
    .max(1000, "Explanation must be 1000 characters or less")
    .optional(),
  difficulty: z.number()
    .int()
    .min(1)
    .max(5),
  options: z.array(optionInputSchema)
    .min(2, "Add between 2 and 6 options")
    .max(6, "Add between 2 and 6 options")
    .refine((options) => options.filter((o) => o.is_correct).length === 1, {
      message: "Exactly one option must be correct",
    })
    .refine((options) => new Set(options.map((o) => o.label)).size === options.length, {
      message: "Option labels must be unique",
    })
});

export type QuestionInput = z.infer<typeof createQuestionSchema>;

export const updateQuestionSchema = z.object({
  prompt: z.string()
    .trim()
    .min(1)
    .max(500)
    .optional(),
  explanation: z.string()
    .trim()
    .min(1)
    .max(1000)
    .optional(),
  difficulty: z.number()
    .int()
    .min(1)
    .max(5)
    .optional(),
  is_active: z.boolean()
    .optional()
})
  .refine((d) => d.prompt !== undefined || d.explanation !== undefined || d.difficulty !== undefined || d.is_active !== undefined, {
    message: "Nothing to update",
  });

export type QuestionUpdate = z.infer<typeof updateQuestionSchema>;
