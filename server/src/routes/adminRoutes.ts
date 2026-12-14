import { Router, type Request, type Response } from "express";
import { requireRole } from "../middleware/requireRole.ts";
import { createQuestion, createTopic, getQuestions, getTopics, updateTopic, type Topic } from "../services/adminService.ts";
import { createQuestionSchema, createTopicSchema, updateTopicSchema, type TopicInput, type TopicUpdate } from "../types/adminSchema.ts";
import { validate } from "../middleware/validate.ts";

export const adminRouter = Router();
adminRouter.use(requireRole('admin'));

adminRouter.get('/', (req: Request, res: Response) => {
  return res.status(200).json({ message: "hello admin" })
});

adminRouter.get('/topics', async (req: Request, res: Response) => {
  const topics = await getTopics();
  return res.status(200).json(topics);
});

adminRouter.post('/topics', validate(createTopicSchema), async (req: Request, res: Response) => {
  const { name } = req.body as TopicInput;
  const topic = await createTopic(name);
  return res.status(201).json({
    message: 'Topic created',
    topic
  });
});

adminRouter.patch('/topics/:id', validate(updateTopicSchema), async (req: Request<{ id: string }>, res: Response) => {
  const topic = await updateTopic(req.params.id, req.body as TopicUpdate);
  res.status(200).json({ message: 'Topic updated', topic });
})

adminRouter.get('/questions', async (req: Request, res: Response) => {
  const questions = await getQuestions();
  return res.status(200).json(questions);
})

adminRouter.post('/topics/:topicId/questions', validate(createQuestionSchema), async (req: Request, res: Response) => {
  const questions = await createQuestion();
  return res.status(200).json(questions);
})
