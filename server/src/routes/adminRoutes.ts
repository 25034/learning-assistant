import { Router, type Request, type Response } from "express";
import { requireRole } from "../middleware/requireRole.ts";
import { createTopic, listTopics, type Topic } from "../services/adminService.ts";
import { createTopicSchema, type TopicInput } from "../types/adminSchema.ts";
import { validate } from "../middleware/validate.ts";

export const adminRouter = Router();
adminRouter.use(requireRole('admin'));

adminRouter.get('/', (req: Request, res: Response) => {
  return res.status(200).json({ message: "hello admin" })
});

adminRouter.get('/topics', async (req: Request, res: Response) => {
  try {
    const topics = await listTopics();
    return res.status(200).json(topics);
  } catch (err) {
    console.error('Topic list error:', err);
    res.status(500).json({ error: 'Could not fetch topics' });
  }
});

adminRouter.post('/topics', validate(createTopicSchema), async (req: Request, res: Response) => {
  const { name } = req.body as TopicInput;

  try {
    const topic = await createTopic(name);
    if (!topic) {
      return res.status(409).json({ error: 'Topic is already registered' });
    }

    return res.status(201).json({
      message: 'Topic created',
      topic
    });
  } catch (err) {
    console.error('Topic creation error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
