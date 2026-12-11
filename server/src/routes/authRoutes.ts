import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/requireAuth.ts';
import { getUserById, registerUser, verifyCredentials } from '../services/authService.ts';
import { validate } from '../middleware/validate.ts';
import { loginSchema, registerSchema, type AuthInput } from '../types/authSchema.ts';
import type { Role } from '../middleware/requireRole.ts';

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

authRouter.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  const { username, password } = req.body as AuthInput;

  try {
    const user = await verifyCredentials(username, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await establishSession(req, user);
    return res.json({ message: 'Logged in', userId: user.id });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Session error' });
  }
});

authRouter.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  const { username, password } = req.body as AuthInput;

  try {
    const user = await registerUser(username, password);
    if (!user) {
      return res.status(409).json({ error: 'Username is already registered' });
    }

    await establishSession(req, user);
    return res.status(201).json({
      message: 'Account created',
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

authRouter.post('/logout', requireAuth, (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Could not log out' });

    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out' });
  });
});

authRouter.get('/me', requireAuth, async (req: Request, res: Response) => {
  const userId = req.session.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const user = await getUserById(userId);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized ' });
    }
    return res.status(200).json(user)
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Could not fetch user' })
  }

});
