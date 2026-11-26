import express, { type NextFunction, type Request, type Response, type RequestHandler } from 'express';
import { z } from "zod"
import { pool } from './db.ts'

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

app.get('/api', (req: Request, res: Response) => {
  res.send({ data: 'Hello, World!' });
})

app.get('/api/users/:id', async (req: Request, res: Response) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Not Found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }

});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
