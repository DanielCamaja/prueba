import pino from 'pino';

export const logger = pino();

export const loggerMiddleware = (req: any, res: any, next: any) => {
  logger.info({
    method: req.method,
    url: req.url,
    body: req.body
  });
  next();
};