import z from "zod";

export const createTopicSchema = z.object({
  name: z.string()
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

export const createQuestionSchema = z.object({
  prompt: z.string()
    .min(1)
    .max(128),
  explanation: z.string()
    .min(1)
    .max(128),
  difficulty: z.number()
    .min(1)
    .max(5)
});

export type QuestionInput = z.infer<typeof createQuestionSchema>;

export const updateQuestionSchema = z.object({
  prompt: z.string()
    .min(1)
    .max(128)
    .optional(),
  explanation: z.string()
    .min(1)
    .max(128)
    .optional(),
  difficulty: z.number()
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
