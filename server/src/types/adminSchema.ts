import z from "zod";

export const createTopicSchema = z.object({
  name: z.string()
    .min(1)
    .max(64)
});

export type TopicInput = z.infer<typeof createTopicSchema>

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
