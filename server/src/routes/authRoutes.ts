import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/requireAuth.ts';
import { registerUser, verifyCredentials } from '../services/authService.ts';

export const authRouter = Router();

function establishSession(req: Request, userId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = userId;
      req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        resolve();
      });
    });
  });
}

authRouter.post('/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Provide a valid username and password' });
  }

  try {
    const user = await verifyCredentials(username, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await establishSession(req, user.id);
    return res.json({ message: 'Logged in', userId: user.id });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Session error' });
  }
});

authRouter.post('/register', async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Provide a valid username and password' });
  }

  try {
    const user = await registerUser(username, password);
    if (!user) {
      return res.status(409).json({ error: 'Username is already registered' });
    }

    await establishSession(req, user.id);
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

authRouter.get('/me', requireAuth, (req: Request, res: Response) => {
  res.json({ userId: req.session.userId });
});
