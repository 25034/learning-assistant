import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/requireAuth.ts';
import { getUserById, registerUser, verifyCredentials } from '../services/authService.ts';
import { validate } from '../middleware/validate.ts';
import { loginSchema, registerSchema, type AuthInput } from '../types/authSchema.ts';
import type { Role } from '../middleware/requireRole.ts';
import { HttpError } from '../utils/HttpError.ts';

export const authRouter = Router();

function establishSession(req: Request, user: { id: string, role: Role }): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.session.role = user.role;
      req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        resolve();
      });
    });
  });
}

function destroySession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => (err ? reject(err) : resolve()));
  })
}

authRouter.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  const { username, password } = req.body as AuthInput;

  const user = await verifyCredentials(username, password);
  await establishSession(req, user);
  return res.json({ message: 'Logged in', userId: user.id });
});

authRouter.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  const { username, password } = req.body as AuthInput;

  const user = await registerUser(username, password);

  await establishSession(req, user);
  return res.status(201).json({
    message: 'Account created',
    user: { id: user.id, username: user.username },
  });
});

authRouter.post('/logout', requireAuth, async (req: Request, res: Response) => {
  await destroySession(req);
  res.clearCookie('connect.sid');
  res.json({ message: 'Logged out' });
});

authRouter.get('/me', requireAuth, async (req: Request, res: Response) => {
  const userId = req.session.userId;
  if (!userId) {
    throw new HttpError(401, 'Unauthorised');
  }

  const user = await getUserById(userId);
  if (!user) {
    throw new HttpError(401, 'Unauthorised');
  }
  return res.status(200).json(user)

});
