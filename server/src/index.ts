import express, { type Request, type Response } from 'express';
import { sessionMiddleware } from './config/session.ts';
import { authRouter } from './routes/authRoutes.ts';
import { adminRouter } from './routes/adminRoutes.ts';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(sessionMiddleware);

app.get('/api', (req: Request, res: Response) => {
  res.send({ data: 'Hello, World!' });
});

app.use('/api', authRouter);
app.use('/api/admin', adminRouter);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
