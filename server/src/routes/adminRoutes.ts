import { Router, type Request, type Response } from "express";
import { requireRole } from "../middleware/requireRole.ts";

export const adminRouter = Router();

adminRouter.get('/', requireRole('admin'), (req: Request, res: Response) => {
  return res.status(200).json({ message: "hello admin" })
});
