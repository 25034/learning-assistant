import { Router, type Request, type Response } from "express";
import { requireRole } from "../middleware/requireRole.ts";
import { createQuestion, createTopic, getQuestionsByTopic, getTopics, updateTopic } from "../services/adminService.ts";
import { createQuestionSchema, createTopicSchema, idParamsSchema, topicIdParamsSchema, updateTopicSchema, type QuestionInput, type TopicInput, type TopicUpdate } from "../types/adminSchema.ts";
import { validate, validateParams } from "../middleware/validate.ts";

export const adminRouter = Router();
adminRouter.use(requireRole('admin'));

adminRouter.get('/', (req: Request, res: Response) => {
  return res.status(200).json({ message: "hello admin" });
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

adminRouter.patch('/topics/:id', validateParams(idParamsSchema), validate(updateTopicSchema), async (req: Request<{ id: string }>, res: Response) => {
  const topic = await updateTopic(req.params.id, req.body as TopicUpdate);
  return res.status(200).json({ message: 'Topic updated', topic });
});

adminRouter.get('/topics/:topicId/questions', validateParams(topicIdParamsSchema), async (req: Request<{ topicId: string }>, res: Response) => {
  const questions = await getQuestionsByTopic(req.params.topicId);
  return res.status(200).json(questions);
});

adminRouter.post('/topics/:topicId/questions', validateParams(topicIdParamsSchema), validate(createQuestionSchema), async (req: Request<{ topicId: string }>, res: Response) => {
  const question = await createQuestion(req.params.topicId, req.body as QuestionInput);
  return res.status(201).json({
    message: 'Question created',
    question
  });
});
