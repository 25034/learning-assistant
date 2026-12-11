import z from "zod";

export const createTopicSchema = z.object({
  name: z.string()
    .min(1)
    .max(64)
});

export type TopicInput = z.infer<typeof createTopicSchema>
