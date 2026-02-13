import { Request, Response, NextFunction } from "express";
import * as service from "../clientes/cliente.service";
import { createClienteSchema } from "./cliente.schema";

export const crear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createClienteSchema.parse(req.body);
    const result = await service.crearCliente(payload);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
