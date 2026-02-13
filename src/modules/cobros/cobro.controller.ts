
import { Request, Response, NextFunction } from "express";
import * as service from "../cobros/cobro.service";
import * as repo from "../cobros/cobro.repository";
import { createCobroSchema, procesarLoteSchema } from "./cobro.schema";

export const registrar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = createCobroSchema.parse(req.body);
    const result = await service.registrarCobro(payload);
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    next(err);
  }
};

export const procesar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw { status: 400, message: "ID de cobro inválido" };
    }

    const result = await service.procesarCobro(id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const procesarLote = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = procesarLoteSchema.parse(req.body);
    const result = await service.procesarLote(payload.ids);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const listarPorCliente = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const clienteId = Number(req.params.id);

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      throw { status: 400, message: "ID de cliente inválido" };
    }

    const result = await repo.findCobrosByCliente(
      clienteId,
      req.query.estado as string,
      req.query.desde as string,
      req.query.hasta as string
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
