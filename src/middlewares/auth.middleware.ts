import { Request, Response, NextFunction } from 'express';

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  const [type, token] = authHeader.split(' ');

  if (type !== 'Bearer' || token !== process.env.API_TOKEN) {
    return res.status(401).json({ message: 'Token inválido' });
  }

  next();
};