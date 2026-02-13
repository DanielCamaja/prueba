import { Router } from "express";
import * as controller from "../clientes/cliente.controller"
import { listarPorCliente } from "../cobros/cobro.controller";

const router = Router();

router.post("/", controller.crear);
router.get("/:id/cobros", listarPorCliente);

export default router;
